CREATE TABLE `student_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`browserKey` varchar(96) NOT NULL,
	`program` varchar(96) NOT NULL,
	`semester` int NOT NULL,
	`academicYear` varchar(24) NOT NULL,
	`section` varchar(32) NOT NULL,
	`totalCredits` int NOT NULL,
	`targetMode` varchar(16) NOT NULL,
	`customTarget` int NOT NULL,
	`subjectsJson` text NOT NULL,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `student_profiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `student_profiles_browserKey_unique` UNIQUE(`browserKey`)
);
