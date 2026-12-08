# Client minimal d'Invoke en local (port 9191) : une image FLUX.3 Klein à partir d'un texte (ADR 0005).
# Avec une image de référence (édition FLUX Kontext, « <ref_image_0> » dans l'invite) : même personne, même cadre.
# Avec une image de départ (img2img, « force » de 0 à 1) : la composition d'un mannequin de pose est gardée.
# python invoke.py <sortie.png> <invite> [graine] [largeur] [hauteur]
import json, os, sys, time, uuid, urllib.request

# Port 9191 par défaut ; INVOKE_API pour une autre instance (ex. http://127.0.0.1:9192/api).
API = os.environ.get('INVOKE_API', 'http://127.0.0.1:9191/api')


def req(methode, chemin, corps=None, brut=False):
    data = None if corps is None else json.dumps(corps).encode()
    h = {'Content-Type': 'application/json'} if corps is not None else {}
    r = urllib.request.urlopen(urllib.request.Request(API + chemin, data=data, method=methode, headers=h), timeout=900)
    b = r.read()
    return b if brut else json.loads(b or b'null')


def televerser(chemin):
    limite = uuid.uuid4().hex
    contenu = open(chemin, 'rb').read()
    corps = (f'--{limite}\r\nContent-Disposition: form-data; name="file"; filename="ref.png"\r\nContent-Type: image/png\r\n\r\n').encode() + contenu + f'\r\n--{limite}--\r\n'.encode()
    r = urllib.request.urlopen(urllib.request.Request(API + '/v1/images/upload?image_category=user&is_intermediate=true', data=corps, method='POST',
                                                      headers={'Content-Type': f'multipart/form-data; boundary={limite}'}), timeout=120)
    return json.loads(r.read())['image_name']


def modele(base, type_):
    for m in req('GET', '/v2/models/')['models']:
        if m['base'] == base and m['type'] == type_:
            return {k: m[k] for k in ('key', 'hash', 'name', 'base', 'type')}
    raise SystemExit(f'modèle introuvable : {base} {type_}')


def generer(sortie, invite, graine=7, largeur=1024, hauteur=768, reference=None, depart=None, force=0.75):
    n = lambda i, t, **kw: {'id': i, 'type': t, **kw}
    noeuds = {
        'charge': n('charge', 'flux3_model_loader', model=modele('flux3', 'main'), vae_model=modele('flux2', 'vae'), qwen3_vl_encoder_model=modele('any', 'qwen3_vl_encoder')),
        'invite': n('invite', 'flux3_text_encoder', prompt=invite),
        'debruit': n('debruit', 'flux3_denoise', width=largeur, height=hauteur, steps=16, seed=graine),
        'decode': n('decode', 'flux2_vae_decode', is_intermediate=False),
    }
    e = lambda a, fa, b, fb: {'source': {'node_id': a, 'field': fa}, 'destination': {'node_id': b, 'field': fb}}
    aretes = [e('charge', 'qwen3_vl_encoder', 'invite', 'qwen3_vl_encoder'), e('charge', 'transformer', 'debruit', 'transformer'),
              e('charge', 'vae', 'debruit', 'vae'), e('invite', 'conditioning', 'debruit', 'positive_conditioning'),
              e('debruit', 'latents', 'decode', 'latents'), e('charge', 'vae', 'decode', 'vae')]
    if reference:
        noeuds['ref'] = n('ref', 'flux_kontext', image={'image_name': televerser(reference)})
        aretes.append(e('ref', 'kontext_cond', 'debruit', 'kontext_conditioning'))
    if depart:
        # Image de départ (mannequin de pose) : l'IA garde la composition et la rend réaliste.
        noeuds['encode'] = n('encode', 'flux2_vae_encode', image={'image_name': televerser(depart)})
        noeuds['debruit']['denoising_start'] = round(1 - force, 3)
        aretes += [e('charge', 'vae', 'encode', 'vae'), e('encode', 'latents', 'debruit', 'latents')]
    lot = {'batch': {'graph': {'id': uuid.uuid4().hex, 'nodes': noeuds, 'edges': aretes}, 'runs': 1}, 'prepend': False}
    ids = req('POST', '/v1/queue/default/enqueue_batch', lot).get('item_ids') or []
    t = time.time()
    while True:
        item = req('GET', f'/v1/queue/default/i/{ids[0]}')
        if item['status'] in ('completed', 'failed', 'canceled'):
            break
        time.sleep(1.5)
    if item['status'] != 'completed':
        raise SystemExit(f"échec : {item.get('error_type')} {item.get('error_message')}")
    nom = next(v['image']['image_name'] for v in item['session']['results'].values() if v.get('type') == 'image_output')
    open(sortie, 'wb').write(req('GET', f'/v1/images/i/{nom}/full', brut=True))
    print(sortie, round(time.time() - t), 's', flush=True)


if __name__ == '__main__':
    a = sys.argv[1:]
    generer(a[0], a[1], int(a[2]) if len(a) > 2 else 7, int(a[3]) if len(a) > 3 else 1024, int(a[4]) if len(a) > 4 else 768)
