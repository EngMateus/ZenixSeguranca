CREATE TABLE `purchases` (
	`id` int AUTO_INCREMENT NOT NULL,
	`clientId` int NOT NULL,
	`marketName` varchar(255) NOT NULL,
	`marketAddress` varchar(512) NOT NULL,
	`itemsJson` text NOT NULL,
	`totalValue` int NOT NULL,
	`status` enum('pending','completed','cancelled') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `purchases_id` PRIMARY KEY(`id`)
);
