CREATE DATABASE IF NOT EXISTS melodia CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE melodia;

CREATE TABLE utilisateur (
  idUtilisateur   INT AUTO_INCREMENT PRIMARY KEY,
  nom             VARCHAR(100) NOT NULL,
  prenom          VARCHAR(100) NOT NULL,
  email           VARCHAR(150) NOT NULL UNIQUE,
  motDePasse      VARCHAR(255) NOT NULL,
  telephone       VARCHAR(20),
  role            ENUM('user', 'admin') DEFAULT 'user',
  statut          ENUM('en_attente', 'approuve', 'refuse') DEFAULT 'en_attente',
  photo           VARCHAR(255) DEFAULT NULL,
  dateInscription DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_statut (statut)
);

-- Compte admin par défaut (mot de passe en clair : Admin123)
INSERT INTO utilisateur (nom, prenom, email, motDePasse, role, statut)
VALUES ('Admin', 'MELODIA', 'admin@melodia.com', 'Admin123', 'admin', 'approuve');
