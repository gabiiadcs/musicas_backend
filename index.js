
import express from "express";
import cors from "cors";
import mysql2 from "mysql2";
import "dotenv/config";

const app = express();

app.use(express.json());
app.use(cors());

// CONEXÃO COM O BANCO DE DADOS
const sql = mysql2.createPool({
    host: process.env.HOST_BANCO,
    user: process.env.USUARIO_BANCO,
    password: process.env.SENHA_BANCO,
    database: process.env.NOME_BANCO
});

// TESTAR CONEXÃO COM O BANCO
sql.getConnection((error, connection) => {
    if (error) {
        console.log("Erro na conexão com o banco:", error);
        return;
    }

    console.log("Banco de dados conectado!");

    connection.release();
});

// LISTAR MÚSICAS
app.get("/", (request, response) => {
    const comandoSelect = "SELECT * FROM musicas_gabriela2bti";

    sql.query(comandoSelect, (error, data) => {
        if (error) {
            console.log("Erro ao buscar músicas:", error);

            return response.status(500).json({
                mensagem: "Erro ao buscar músicas!"
            });
        }

        response.json(data);
    });
});

// CADASTRAR MÚSICA
app.post("/cadastrar", (request, response) => {
    const { titulo, artista, genero, ano, duracao } = request.body;

    // VERIFICAR SE TODOS OS CAMPOS FORAM PREENCHIDOS
    if (!titulo || !artista || !genero || !ano || !duracao) {
        return response.status(400).json({
            mensagem: "Preencha todos os campos!"
        });
    }

    const comandoInsert = `
        INSERT INTO musicas_gabriela2bti
        (titulo, artista, genero, ano, duracao)
        VALUES (?, ?, ?, ?, ?)
    `;

    sql.query(
        comandoInsert,
        [titulo, artista, genero, ano, duracao],
        (error) => {
            if (error) {
                console.log("Erro ao cadastrar música:", error);

                return response.status(500).json({
                    mensagem: "Erro ao cadastrar música!"
                });
            }

            response.status(201).json({
                mensagem: "Música cadastrada com sucesso!"
            });
        }
    );
});

// INICIAR SERVIDOR
app.listen(3000, () => {
    console.log("Servidor online!");
});

export default app;
