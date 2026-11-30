CREATE TABLE `bunk_rooms` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(8) NOT NULL,
	`label` varchar(96) NOT NULL,
	`nextLecture` varchar(96) NOT NULL,
	`lectureStartsAt` timestamp,
	`createdBy` varchar(64),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bunk_rooms_id` PRIMARY KEY(`id`),
	CONSTRAINT `bunk_rooms_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `lecture_reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roomCode` varchar(8) NOT NULL,
	`reporterKey` varchar(96) NOT NULL,
	`status` enum('cancelled','on','unverified') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `lecture_reports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `roast_post_votes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`postId` int NOT NULL,
	`voterKey` varchar(96) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `roast_post_votes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `roast_posts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`authorName` varchar(32) NOT NULL,
	`content` text NOT NULL,
	`category` varchar(32) NOT NULL,
	`votes` int NOT NULL DEFAULT 0,
	`seeded` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `roast_posts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `room_votes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`roomCode` varchar(8) NOT NULL,
	`voterKey` varchar(96) NOT NULL,
	`choice` enum('bunk','attend','wait') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `room_votes_id` PRIMARY KEY(`id`)
);
