import { existsSync, writeFileSync, unlinkSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import os from "node:os";
import dotenv from "dotenv";
import FtpDeploy from "ftp-deploy";
import ftp from "@icetee/ftp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontRoot = path.resolve(__dirname, "..");

const envFtpPath = path.join(frontRoot, ".env.ftp.hom");
if (!existsSync(envFtpPath)) {
  console.error(`Arquivo ".env.ftp.hom" não encontrado em ${frontRoot}.`);
  process.exit(1);
}

dotenv.config({ path: envFtpPath });

const required = ["FTP_HOST", "FTP_USER", "FTP_PASSWORD"];
const missing = required.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(`Variáveis faltando em ".env.ftp.hom": ${missing.join(", ")}`);
  process.exit(1);
}

const backendPublish = path.resolve(
  frontRoot,
  "..",
  "ambiental-licenciamento-backend",
  "ambiental-licenciamento-backend",
  "bin",
  "Release",
  "net10.0",
  "publish"
);

if (!existsSync(backendPublish)) {
  console.error(`Pasta de publish do backend não encontrada: ${backendPublish}`);
  console.error("Execute primeiro: dotnet publish -c Release");
  process.exit(1);
}

const REMOTE_DIR = "/hom/licenciamentoapi";
const ftpConfig = {
  host: process.env.FTP_HOST,
  port: Number(process.env.FTP_PORT || 21),
  user: process.env.FTP_USER,
  password: process.env.FTP_PASSWORD,
  secure: process.env.FTP_SECURE === "true",
  secureOptions: { rejectUnauthorized: false },
};

function ftpConnect() {
  return new Promise((resolve, reject) => {
    const c = new ftp();
    c.on("ready", () => resolve(c));
    c.on("error", reject);
    c.connect(ftpConfig);
  });
}

function ftpPut(c, localPath, remotePath) {
  return new Promise((resolve, reject) => {
    c.put(localPath, remotePath, (err) => (err ? reject(err) : resolve()));
  });
}

function ftpDelete(c, remotePath) {
  return new Promise((resolve) => {
    c.delete(remotePath, () => resolve()); // ignora erro se não existir
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// Cria app_offline.htm local temporário
const appOfflineLocal = path.join(os.tmpdir(), "app_offline.htm");
writeFileSync(appOfflineLocal, "<html><body>Publicando nova versão, aguarde...</body></html>");

try {
  // 1. Coloca app_offline.htm para forçar IIS a liberar os DLLs
  console.log("Colocando app offline...");
  const c1 = await ftpConnect();
  await ftpPut(c1, appOfflineLocal, `${REMOTE_DIR}/app_offline.htm`);
  c1.end();
  console.log("app_offline.htm enviado. Aguardando IIS liberar os arquivos...");
  await sleep(3000);

  // 2. Faz o deploy completo
  console.log(`Publicando "${backendPublish}" em ${ftpConfig.host}:${REMOTE_DIR} ...`);
  const ftpDeploy = new FtpDeploy();
  ftpDeploy.on("uploading", (data) => {
    process.stdout.write(`\r[${data.transferredFileCount}/${data.totalFilesCount}] ${data.filename}`);
  });
  ftpDeploy.on("uploaded", (data) => {
    process.stdout.write(`\r[${data.transferredFileCount}/${data.totalFilesCount}] ok ${data.filename}\n`);
  });
  ftpDeploy.on("upload-error", (data) => {
    console.error(`\nErro ao enviar ${data.filename}: ${data.err}`);
  });

  await ftpDeploy.deploy({
    user: ftpConfig.user,
    password: ftpConfig.password,
    host: ftpConfig.host,
    port: ftpConfig.port,
    localRoot: backendPublish,
    remoteRoot: REMOTE_DIR,
    include: ["*", "**/*"],
    exclude: ["app_offline.htm"],
    deleteRemote: false,
    forcePasv: true,
    secure: ftpConfig.secure,
  });

  // 3. Remove app_offline.htm para IIS subir o app novamente
  console.log("\nRemovendo app_offline.htm para reativar o app...");
  const c2 = await ftpConnect();
  await ftpDelete(c2, `${REMOTE_DIR}/app_offline.htm`);
  c2.end();

  console.log("Deploy de homologação do backend concluído com sucesso.");
} catch (err) {
  console.error("\nFalha no deploy do backend:", err);
  // Tenta remover app_offline.htm mesmo em caso de erro
  try {
    const c = await ftpConnect();
    await ftpDelete(c, `${REMOTE_DIR}/app_offline.htm`);
    c.end();
    console.log("app_offline.htm removido após falha.");
  } catch {
    console.error("ATENÇÃO: app_offline.htm pode ter ficado no servidor — remova manualmente.");
  }
  process.exit(1);
} finally {
  try { unlinkSync(appOfflineLocal); } catch {}
}
