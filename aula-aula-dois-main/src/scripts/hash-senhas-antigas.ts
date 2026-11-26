import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { hash } from 'bcryptjs';
import { PrismaClient } from '../generated/prisma/client';

// Roda no build, depois das migrations: criptografa com bcrypt as senhas que ainda estão
// em texto puro (contas criadas antes do login com bcrypt). Pode rodar várias vezes,
// porque só mexe nas senhas que ainda não estão em bcrypt.
const BCRYPT = /^\$2[aby]\$\d{2}\$/;

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('A variável de ambiente DATABASE_URL não está definida');
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });

  try {
    const usuarios = await prisma.user.findMany({
      select: { id: true, senha: true },
    });
    const antigos = usuarios.filter((u) => !BCRYPT.test(u.senha));

    for (const usuario of antigos) {
      await prisma.user.update({
        where: { id: usuario.id },
        data: { senha: await hash(usuario.senha, 12) },
      });
    }

    console.log(
      `Senhas convertidas para bcrypt: ${antigos.length} de ${usuarios.length} usuário(s)`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((erro: unknown) => {
  console.error('Falha ao converter as senhas antigas:', erro);
  process.exit(1);
});
