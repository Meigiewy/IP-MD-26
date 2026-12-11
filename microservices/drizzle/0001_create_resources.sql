CREATE TABLE `resources` (
    `id` text PRIMARY KEY NOT NULL,
    `code` text NOT NULL UNIQUE,
    `name` text NOT NULL,
    `is_active` integer DEFAULT 1 NOT NULL,
    `created_at` integer NOT NULL
);
