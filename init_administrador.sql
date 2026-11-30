CREATE DATABASE IF NOT EXISTS `administrador-PW`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE `administrador-PW`;

DROP TABLE IF EXISTS `usuario`;

CREATE TABLE `usuario` (
  `Correo` varchar(100) NOT NULL,
  `Nombre` varchar(100) NOT NULL,
  `Sede` varchar(100) NOT NULL,
  `Contrasena` varchar(255) NOT NULL DEFAULT '',
  PRIMARY KEY (`Correo`)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO `usuario`
  (`Correo`, `Nombre`, `Sede`, `Contrasena`)
VALUES
  ('administrador@uv.cl', 'administrador1', 'valparaiso', 'scrypt$tkjbHyksG_RvytslzI2Tig$DazGQXDB-k4Wn6foFyzt4AIX79azGp4epjpRFBYPIwy9R7eTFFIMExTHgAIKg612p67hY9G8Z5eL6tO1TBURqQ');