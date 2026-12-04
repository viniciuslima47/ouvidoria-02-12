// Uso: node scripts/setAdmin.js email@do-admin.com
// Requer: npm i firebase-admin  e a chave de serviço em scripts/serviceAccountKey.json
// (Console > Configurações do projeto > Contas de serviço > Gerar nova chave privada)
// NUNCA faça commit da chave. Adicione scripts/serviceAccountKey.json ao .gitignore.
const admin = require("firebase-admin");
admin.initializeApp({
  credential: admin.credential.cert(require("./serviceAccountKey.json")),
});

const email = process.argv[2];
if (!email) {
  console.error("Informe o e-mail.");
  process.exit(1);
}

admin
  .auth()
  .getUserByEmail(email)
  .then((u) => admin.auth().setCustomUserClaims(u.uid, { admin: true }))
  .then(() => {
    console.log(
      `${email} agora é administrador (faça login novamente no app).`,
    );
    process.exit(0);
  })
  .catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
