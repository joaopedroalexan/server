const aedes = require("aedes")();
const mqtt = require("mqtt");
const { createServer } = require("net");
const mysql = require("mysql2");

//CONEXÃO MYSQL
const pool = mysql.createPool({
  host: "localhost",
  user: "alunods",
  password: "senai@604",
  database: "mqtt",
});

//CONFIG DO BROKER MQTT
const server = createServer(aedes.handle);
const PORT = 1883;
server.listen(PORT, () => {
  console.log(`broker mqtt rodando: ${PORT}`);
});
aedes.on("publish", async (packet, client) => {
  if (packet.topic === "iot/esp32") {
    try {
      const payload = JSON.parse(packet.payload.toString());
      //Exemplo de payload
      //{sensor: "temperatura", valor: 25.5}
      const { sensor, valor } = payload;

      //insert...
      pool.query(
        `INSERT INTO sensores(sensor,valor) VALUES (?,?)`,
        [sensor, valor],
        (err, results) => {
          if (err) console.error("erro ao inserir no mysql:", err);
          else console.log("Dados inseridos", results);
        }
      );
    } catch (error) {
      console.error("erro ao processar mensagem: ", error);
    }
  }
});
