// Le Worker du site : sert dist/ (Astro statique) et reçoit les inscriptions à la lettre.
// POST /lettre/ (champ « email ») → KV LETTRE, clé = l'adresse, valeur = date et page d'origine.
// Export des inscrits : npx wrangler kv key list --binding LETTRE --remote
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

export default {
  async fetch(requete, env) {
    const url = new URL(requete.url);
    if (url.pathname === '/lettre/' || url.pathname === '/lettre') {
      if (requete.method !== 'POST') return Response.redirect(new URL('/liens/', url), 303);
      let donnees;
      try {
        donnees = await requete.formData();
      } catch {
        return new Response('Formulaire illisible.', {status: 400});
      }
      const email = String(donnees.get('email') ?? '').trim().toLowerCase();
      if (!EMAIL.test(email)) return new Response('Adresse e-mail invalide.', {status: 400});
      const source = String(donnees.get('source') ?? '').slice(0, 30);
      if (!(await env.LETTRE.get(email))) {
        await env.LETTRE.put(email, JSON.stringify({date: new Date().toISOString(), source}));
      }
      return Response.redirect(new URL('/lettre/merci/', url), 303);
    }
    return env.ASSETS.fetch(requete);
  },
};
