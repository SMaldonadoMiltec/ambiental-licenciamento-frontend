import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import dotenv from "dotenv";
import FtpDeploy from "ftp-deploy";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

const envFtpPath = path.join(projectRoot, ".env.ftp.lab");
if (!existsSync(envFtpPath)) {
  console.error(
    `Arquivo ".env.ftp.lab" não encontrado em ${projectRoot}.\n` +
      'Copie ".env.ftp.hom.example" para ".env.ftp.lab" e preencha as credenciais antes de rodar o deploy.'
  );
  process.exit(1);
}

dotenv.config({ path: envFtpPath });

const required = ["FTP_HOST", "FTP_USER", "FTP_PASSWORD", "FTP_REMOTE_DIR"];
const missing = required.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(
    `As seguintes variáveis estão faltando em ".env.ftp.lab": ${missing.join(", ")}`
  );
  process.exit(1);
}

const distPath = path.join(projectRoot, "dist");
if (!existsSync(distPath)) {
  console.error(`Pasta "dist" não encontrada em ${projectRoot}. Rode o build antes do deploy.`);
  process.exit(1);
}

const config = {
  user: process.env.FTP_USER,
  password: process.env.FTP_PASSWORD,
  host: process.env.FTP_HOST,
  port: Number(process.env.FTP_PORT || 21),
  localRoot: distPath,
  remoteRoot: process.env.FTP_REMOTE_DIR,
  include: ["*", "**/*"],
  exclude: [],
  deleteRemote: process.env.FTP_DELETE_REMOTE === "true",
  forcePasv: true,
  secure: process.env.FTP_SECURE === "true",
};

const ftpDeploy = new FtpDeploy();

ftpDeploy.on("uploading", (data) => {
  console.log(`[${data.transferredFileCount}/${data.totalFilesCount}] enviando ${data.filename}`);
});

ftpDeploy.on("uploaded", (data) => {
  console.log(`[${data.transferredFileCount}/${data.totalFilesCount}] ok ${data.filename}`);
});

ftpDeploy.on("upload-error", (data) => {
  console.error(`Erro ao enviar ${data.filename}: ${data.err}`);
});

ftpDeploy.on("log", (message) => {
  console.log(message);
});

console.log(`Publicando "${distPath}" em ${config.host}:${config.remoteRoot} ...`);

try {
  await ftpDeploy.deploy(config);
  console.log("Deploy de laboratório concluído com sucesso.");
} catch (err) {
  console.error("Falha no deploy de laboratório:", err);
  process.exit(1);
}
