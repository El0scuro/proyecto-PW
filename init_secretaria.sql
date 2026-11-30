CREATE DATABASE IF NOT EXISTS `secretaria-PW`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE `secretaria-PW`;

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