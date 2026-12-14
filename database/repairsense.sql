-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: repairsense
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `category`
--

DROP TABLE IF EXISTS `category`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `category` (
  `category_id` int NOT NULL,
  `category_name` varchar(45) NOT NULL,
  PRIMARY KEY (`category_id`),
  UNIQUE KEY `category_name_UNIQUE` (`category_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `category`
--

LOCK TABLES `category` WRITE;
/*!40000 ALTER TABLE `category` DISABLE KEYS */;
INSERT INTO `category` VALUES (2,'Electrical'),(3,'IT / Network'),(4,'Other'),(1,'Plumbing');
/*!40000 ALTER TABLE `category` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `photo`
--

DROP TABLE IF EXISTS `photo`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `photo` (
  `photo_id` int NOT NULL AUTO_INCREMENT,
  `photo_name` varchar(500) NOT NULL,
  PRIMARY KEY (`photo_id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `photo`
--

LOCK TABLES `photo` WRITE;
/*!40000 ALTER TABLE `photo` DISABLE KEYS */;
INSERT INTO `photo` VALUES (1,'leak.jpg'),(2,'1796968797212-156814.jpg'),(4,'1796978448503-836338.png'),(5,'1796995166836-896612.png'),(10,'09106295-74cc-4648-9d6a-1aec21119d8b.webp'),(17,'95d2a748-c85f-4b40-8e38-6dc6d340517a.webp'),(18,'70576414-86fe-4da0-a50b-047c0d2b3748.jpg'),(19,'54539ddb-e84e-4d46-93bf-68441df9ecfa.jpg'),(20,'53999eb6-691f-45d0-9c3a-364c1e3e85eb.jpg');
/*!40000 ALTER TABLE `photo` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `priority`
--

DROP TABLE IF EXISTS `priority`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `priority` (
  `priority_id` int NOT NULL,
  `priority_lvl` enum('Low','Medium','High') NOT NULL DEFAULT 'Medium',
  PRIMARY KEY (`priority_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `priority`
--

LOCK TABLES `priority` WRITE;
/*!40000 ALTER TABLE `priority` DISABLE KEYS */;
INSERT INTO `priority` VALUES (1,'Low'),(2,'Medium'),(3,'High');
/*!40000 ALTER TABLE `priority` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ticket`
--

DROP TABLE IF EXISTS `ticket`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ticket` (
  `ticket_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `category_id` int NOT NULL,
  `priority_id` int NOT NULL,
  `title` varchar(120) NOT NULL,
  `description` text NOT NULL,
  `location` varchar(200) NOT NULL,
  `photo_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `status` enum('Pending','In Progress','Resolved') NOT NULL DEFAULT 'Pending',
  PRIMARY KEY (`ticket_id`),
  KEY `fk_ticket_user` (`user_id`),
  KEY `fk_ticket_category` (`category_id`),
  KEY `fk_ticket_priority` (`priority_id`),
  KEY `fk_ticket_photo` (`photo_id`),
  CONSTRAINT `fk_ticket_category` FOREIGN KEY (`category_id`) REFERENCES `category` (`category_id`),
  CONSTRAINT `fk_ticket_photo` FOREIGN KEY (`photo_id`) REFERENCES `photo` (`photo_id`),
  CONSTRAINT `fk_ticket_priority` FOREIGN KEY (`priority_id`) REFERENCES `priority` (`priority_id`),
  CONSTRAINT `fk_ticket_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=39 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ticket`
--

LOCK TABLES `ticket` WRITE;
/*!40000 ALTER TABLE `ticket` DISABLE KEYS */;
INSERT INTO `ticket` VALUES (14,8,4,2,'broken chair','pls repair asap','Room 11',10,'2026-12-13 19:23:49','In Progress'),(25,4,3,1,'sde','dcvc','rtf',NULL,'2026-12-13 23:07:13','Pending'),(26,4,1,3,'bali na kamot','nadislocate tungod sa kadanghag','Comlab 203',NULL,'2026-12-13 23:09:49','Pending'),(28,4,4,3,'guba chair','pls help me asap','sa ako heart',17,'2026-12-13 23:12:17','Resolved'),(30,24,4,1,'aircon init','tabanvgggg','201',NULL,'2026-12-13 23:15:14','Resolved'),(31,4,1,2,'evervt','brebr','vtreb',NULL,'2026-12-13 23:26:05','Resolved'),(32,4,1,2,'fvdbjfbgrk','df ergnjknr','brjf rkj',NULL,'2026-12-14 00:41:04','In Progress'),(33,4,4,3,'broken heart','hurhurhur','yati',NULL,'2026-12-14 01:02:41','Resolved'),(36,5,1,3,'Plumbing inspection','Please review the attached photo and arrange a maintenance visit. Check the fixture and nearby connections for leaks or drainage problems. Please record the findings and let me know if a follow-up visit is needed.','Room 302',18,'2026-12-14 03:49:26','Resolved'),(37,5,2,2,'Electrical inspection','Please review the attached photo and arrange a maintenance visit. Check the affected electrical equipment and determine whether it needs repair. Please record the findings and let me know if a follow-up visit is needed.','Room 302',19,'2026-12-14 03:53:29','Resolved'),(38,4,3,3,'IT or network support','Please review the attached photo and arrange a maintenance visit. Test the equipment and its connection to identify the source of the issue. Please record the findings and let me know if a follow-up visit is needed.','Room 302',20,'2026-12-14 22:42:15','Resolved');
/*!40000 ALTER TABLE `ticket` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ticket_history`
--

DROP TABLE IF EXISTS `ticket_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ticket_history` (
  `history_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `ticket_id` int NOT NULL,
  `old_status` varchar(20) DEFAULT NULL,
  `new_status` varchar(20) NOT NULL,
  `remarks` text,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`history_id`),
  KEY `user_id_idx` (`user_id`),
  KEY `fk_history_ticket` (`ticket_id`),
  CONSTRAINT `fk_history_ticket` FOREIGN KEY (`ticket_id`) REFERENCES `ticket` (`ticket_id`),
  CONSTRAINT `fk_history_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=55 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ticket_history`
--

LOCK TABLES `ticket_history` WRITE;
/*!40000 ALTER TABLE `ticket_history` DISABLE KEYS */;
INSERT INTO `ticket_history` VALUES (7,8,14,NULL,'Pending','Request submitted','2026-12-13 19:23:49'),(18,4,25,NULL,'Pending','Request submitted','2026-12-13 23:07:13'),(19,4,26,NULL,'Pending','Request submitted','2026-12-13 23:09:49'),(21,4,28,NULL,'Pending','Request submitted','2026-12-13 23:12:17'),(23,24,30,NULL,'Pending','Request submitted','2026-12-13 23:15:14'),(24,4,31,NULL,'Pending','Request submitted','2026-12-13 23:26:05'),(25,4,31,'Pending','Resolved',NULL,'2026-12-13 23:40:24'),(27,4,32,NULL,'Pending','Request submitted','2026-12-14 00:41:04'),(28,4,32,'Pending','Resolved',NULL,'2026-12-14 00:41:36'),(29,4,32,'Resolved','In Progress',NULL,'2026-12-14 00:41:52'),(30,4,33,NULL,'Pending','Request submitted','2026-12-14 01:02:41'),(34,4,33,'Pending','In Progress',NULL,'2026-12-14 01:37:55'),(35,4,33,'In Progress','Resolved',NULL,'2026-12-14 01:38:07'),(39,5,36,NULL,'Pending','Request submitted','2026-12-14 03:49:26'),(40,5,37,NULL,'Pending','Request submitted','2026-12-14 03:53:29'),(41,4,37,'Pending','In Progress','gi adto nas electrician','2026-12-14 21:10:05'),(42,4,36,'Pending','In Progress',NULL,'2026-12-14 21:48:52'),(43,4,37,'In Progress','Resolved',NULL,'2026-12-14 21:55:27'),(44,4,36,'In Progress','Resolved',NULL,'2026-12-14 21:56:50'),(45,4,30,'Pending','In Progress',NULL,'2026-12-14 21:56:59'),(46,4,30,'In Progress','Resolved',NULL,'2026-12-14 21:57:11'),(47,4,28,'Pending','In Progress',NULL,'2026-12-14 22:13:51'),(48,4,28,'In Progress','Resolved',NULL,'2026-12-14 22:14:01'),(49,4,14,'Pending','In Progress','niadto na carpenter','2026-12-14 22:18:12'),(50,4,38,NULL,'Pending','Request submitted','2026-12-14 22:42:15'),(51,4,38,'Pending','In Progress',NULL,'2026-12-14 22:42:50'),(52,4,38,'In Progress','Pending',NULL,'2026-12-14 22:42:56'),(53,4,38,'Pending','In Progress',NULL,'2026-12-14 22:42:58'),(54,4,38,'In Progress','Resolved',NULL,'2026-12-14 22:43:06');
/*!40000 ALTER TABLE `ticket_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `full_name` varchar(45) NOT NULL,
  `role` varchar(20) NOT NULL,
  `department` enum('COT','CEAS','COE','CME') NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user`
--

LOCK TABLES `user` WRITE;
/*!40000 ALTER TABLE `user` DISABLE KEYS */;
INSERT INTO `user` VALUES (4,'Wilson M. Oliverio Jr.','admin','COT','admin_repairsense@gmail.com','$2b$10$gSeuUPeEgmJHsqCPj/qIB.fVw4APJLNL67eQRS.F2dGDOuuV6QuXC'),(5,'Bonen The Great','Student','CME','bonen@gmail.com','$2b$10$XS3WD2aWuOTeNTkFriUNPOtiPm93akOsASjtlJheZslAX.M2sVBmG'),(6,'Jonalyn M. Malmisa','Student','COT','jonalynmalmisa75@gmail.com','$2b$10$AEkhtuEOog62o7EjYCz5p.qsplC3n0xjObHPBEne9axMWRadASo12'),(7,'Jet Aime B. Formentera','Student','COT','jetaime123@gmail.com','$2b$10$/GbqOXTigPlDxQ2k5BupqeIbKXa3L6Z44sQ9bp2NQ.FASi1hUshWO'),(8,'Peñas, Jelyn','Student','COT','penasjelyn96@gmail.com','$2b$10$gxV8UTrJvFyzYPNhmambBeeD4QZxKfyJAh8INsKtqGikyCzxvtrqK'),(9,'Mariane Ortizano','Student','COT','ortizanomariane14@gmail.com','$2b$10$Wh0sUiLI4K8vKhzNox.ZbuGChH5qxZTpXgKWKlSP12NfvnZQ7zzIe'),(10,'jaylen brown james','Student','COT','jayroa.malone51@gmail.com','$2b$10$IeImBNjvYyomUCtJy46VL.BV2MrAnRa.x9PILnTziE9Nd/Vd1VDtS'),(12,'Mariane Ortizano','Student','COT','ortizano123@gmail.com','$2b$10$V.yIcHGVIA5hD8Mot6O7UuqLqm77eCunZzZMKSiQrQ3Fxoq1A8OYK'),(16,'Jet Aime Formentera','Student','COE','jetaime9166@gmail.com','$2b$10$d4bZmsn1RBBSq8hapOHFpu6aY5tjdx/mZTc964gGsjqcy3le/WyOG'),(17,'Francis Jr.','Student','COT','francisjr11@gmail.com','$2b$10$J0KxCLiIjj3x6MxsBhVrzu4UiXhol3upPWEYre6qDQSX.YMZcfSb.'),(18,'Mariane Ortizano','Student','COT','maryanich@gmail.com','$2b$10$lvMvSOV9P8DnSHw4anEYvuTD6DYbVD4GzuQBhmfyreKyxpMjqehjO'),(19,'Bunyot12345','Student','COT','bilatlami@gmail.com','$2b$10$yFb7CDX6YK1zjAG1ouFp4uyJRuG9KQvBCLLzBiISrvMzJ1nCQzyYu'),(22,'jasten','Faculty','COE','jastenberber@gmail.com','$2b$10$RJwAaI.v5G5T/3SGDzuOtORcQoWo03Px2NVP7OHushx7Qr6wUPff.'),(23,'Jasmine Husain','Student','CEAS','jasmine@gmail.com','$2b$10$iQYGbQ3rAtdXLltYNRYtcu3B2TEEUYBvG.gOGsPxmPne15ae3t.NC'),(24,'kj endics','Student','CME','justmekj@gmail.com','$2b$10$nGtKAhBy0IPJbiyEyAQSB.LpNq4CUat/07VPUr5Ug.EyH5IqrBoz6');
/*!40000 ALTER TABLE `user` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-14 22:56:46
