CREATE TABLE `chapters` (
	`id` integer PRIMARY KEY NOT NULL,
	`title` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `progress` (
	`owner` text NOT NULL,
	`chapter` integer NOT NULL,
	`finished` integer DEFAULT 0 NOT NULL,
	`bookmarked` integer DEFAULT 0 NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`updated_at` text NOT NULL,
	PRIMARY KEY(`owner`, `chapter`),
	FOREIGN KEY (`chapter`) REFERENCES `chapters`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `recent_study` ON `progress` (`owner`,`updated_at`);