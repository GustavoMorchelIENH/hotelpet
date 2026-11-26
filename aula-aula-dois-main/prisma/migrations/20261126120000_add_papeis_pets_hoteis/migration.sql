-- Perfis de acesso
CREATE TYPE "Papel" AS ENUM ('CLIENTE', 'DONO_HOTEL', 'ADMIN');

-- Usuários: perfil e endereço completo
ALTER TABLE "users"
    ADD COLUMN "papel" "Papel" NOT NULL DEFAULT 'CLIENTE',
    ADD COLUMN "cep" VARCHAR(9),
    ADD COLUMN "logradouro" VARCHAR(200),
    ADD COLUMN "numero" VARCHAR(20),
    ADD COLUMN "complemento" VARCHAR(100),
    ADD COLUMN "bairro" VARCHAR(100),
    ADD COLUMN "cidade" VARCHAR(100),
    ADD COLUMN "uf" CHAR(2);

-- Pets dos tutores
CREATE TABLE "pets" (
    "id" SERIAL PRIMARY KEY,
    "userId" INTEGER NOT NULL,
    "nome" VARCHAR(60) NOT NULL,
    "raca" VARCHAR(60) NOT NULL,
    "racaNome" VARCHAR(80) NOT NULL,
    "sexo" VARCHAR(5) NOT NULL,
    "idade" INTEGER NOT NULL,
    "peso" DECIMAL(5,2) NOT NULL,
    "castrado" BOOLEAN NOT NULL DEFAULT false,
    "vacinado" BOOLEAN NOT NULL DEFAULT false,
    "observacoes" TEXT,
    "fotoUrl" VARCHAR(500),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "pets_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Hotéis: dono, endereço, mapa e informações extras
ALTER TABLE "hotels"
    ADD COLUMN "donoId" INTEGER,
    ADD COLUMN "ativo" BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN "telefone" VARCHAR(20),
    ADD COLUMN "servicos" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    ADD COLUMN "cep" VARCHAR(9),
    ADD COLUMN "logradouro" VARCHAR(200),
    ADD COLUMN "numero" VARCHAR(20),
    ADD COLUMN "complemento" VARCHAR(100),
    ADD COLUMN "bairro" VARCHAR(100),
    ADD COLUMN "cidade" VARCHAR(100),
    ADD COLUMN "uf" CHAR(2),
    ADD COLUMN "latitude" DOUBLE PRECISION,
    ADD COLUMN "longitude" DOUBLE PRECISION,
    ADD CONSTRAINT "hotels_donoId_fkey" FOREIGN KEY ("donoId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "hotel_fotos" (
    "id" SERIAL PRIMARY KEY,
    "hotelId" INTEGER NOT NULL,
    "url" VARCHAR(500),
    "dados" BYTEA,
    "mimeType" VARCHAR(50),
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "hotel_fotos_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "hotels"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "hotel_fotos_hotelId_idx" ON "hotel_fotos"("hotelId");

-- Completa os hotéis de exemplo com cidade, coordenadas, serviços e mais fotos
UPDATE "hotels" AS h SET
    "cidade" = v.cidade,
    "uf" = v.uf,
    "latitude" = v.lat,
    "longitude" = v.lng,
    "servicos" = v.servicos
FROM (VALUES
    ('Hotel Verde',  'São Paulo',      'SP', -23.5505, -46.6333, ARRAY['Área de lazer', 'Monitoramento 24h', 'Banho e tosa']),
    ('Pata Feliz',   'Rio de Janeiro', 'RJ', -22.9068, -43.1729, ARRAY['Passeios diários', 'Veterinário de plantão']),
    ('Pet Charm',    'Curitiba',       'PR', -25.4284, -49.2733, ARRAY['Ar-condicionado', 'Câmeras ao vivo', 'Adestramento']),
    ('Canino Hotel', 'Belo Horizonte', 'MG', -19.9167, -43.9345, ARRAY['Passeios diários', 'Piscina para cães']),
    ('Ninho Pet',    'Salvador',       'BA', -12.9777, -38.5016, ARRAY['Área de lazer', 'Alimentação natural']),
    ('Mundo Pet',    'Porto Alegre',   'RS', -30.0346, -51.2177, ARRAY['Banho e tosa', 'Táxi pet', 'Veterinário de plantão'])
) AS v(nome, cidade, uf, lat, lng, servicos)
WHERE h."nome" = v.nome;

INSERT INTO "hotel_fotos" ("hotelId", "url", "ordem")
SELECT "id", "fotoUrl", 0 FROM "hotels" WHERE "fotoUrl" IS NOT NULL;

INSERT INTO "hotel_fotos" ("hotelId", "url", "ordem")
SELECT h."id", f.url, f.ordem
FROM "hotels" h
CROSS JOIN (VALUES
    ('https://images.unsplash.com/photo-1542296332-2e4473faf563?auto=format&fit=crop&w=1200&q=80', 1),
    ('https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=1200&q=80', 2),
    ('https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=1200&q=80', 3)
) AS f(url, ordem);
