-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 13, 2026 at 03:50 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

CREATE DATABASE IF NOT EXISTS `automate_assessment_application` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `automate_assessment_application`;

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `automate_assessment_application`
--

-- --------------------------------------------------------

--
-- Table structure for table `classes`
--

CREATE TABLE `classes` (
  `class_id` int(11) NOT NULL,
  `teacher_id` int(11) NOT NULL,
  `class_name` varchar(150) NOT NULL,
  `subject` varchar(150) NOT NULL,
  `section` varchar(100) DEFAULT NULL,
  `class_code` varchar(20) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `cover_color` varchar(50) DEFAULT NULL,
  `is_archived` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- (data removed)

-- --------------------------------------------------------

--
-- Table structure for table `enrollments`
--

CREATE TABLE `enrollments` (
  `enrollment_id` int(11) NOT NULL,
  `class_id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `joined_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `student_archived` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- (data removed)

-- --------------------------------------------------------

--
-- Table structure for table `exams`
--

CREATE TABLE `exams` (
  `exam_id` int(11) NOT NULL,
  `class_id` int(11) NOT NULL,
  `teacher_id` int(11) NOT NULL,
  `exam_title` varchar(200) NOT NULL,
  `exam_date` date DEFAULT NULL,
  `start_time` time DEFAULT NULL,
  `end_time` time DEFAULT NULL,
  `status` enum('Draft','Published','Closed') DEFAULT 'Draft',
  `total_items` int(11) DEFAULT 0,
  `total_points` decimal(6,2) DEFAULT 0.00,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `exam_subject` varchar(150) NOT NULL DEFAULT '',
  `draft_step` tinyint(4) NOT NULL DEFAULT 1,
  `is_archived` tinyint(1) NOT NULL DEFAULT 0,
  `archived_by` int(11) DEFAULT NULL,
  `archived_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- (data removed)

-- --------------------------------------------------------

--
-- Table structure for table `exam_questions`
--

CREATE TABLE `exam_questions` (
  `question_id` int(11) NOT NULL,
  `exam_id` int(11) NOT NULL,
  `question_number` int(11) NOT NULL,
  `question_type` enum('MCQ','Essay') NOT NULL,
  `question_text` longtext NOT NULL,
  `option_a` longtext DEFAULT NULL,
  `option_b` longtext DEFAULT NULL,
  `option_c` longtext DEFAULT NULL,
  `option_d` longtext DEFAULT NULL,
  `option_e` longtext DEFAULT NULL,
  `correct_option` char(1) DEFAULT NULL,
  `answer_key` longtext DEFAULT NULL,
  `points` decimal(6,2) NOT NULL DEFAULT 1.00,
  `key_concepts` longtext DEFAULT NULL,
  `keywords` longtext DEFAULT NULL,
  `requirements` longtext DEFAULT NULL,
  `expected_response_format` varchar(50) NOT NULL DEFAULT 'one_paragraph',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- (data removed)

-- --------------------------------------------------------

--
-- Table structure for table `exam_rubrics`
--

CREATE TABLE `exam_rubrics` (
  `rubric_id` int(11) NOT NULL,
  `exam_id` int(11) NOT NULL,
  `question_id` int(11) DEFAULT NULL,
  `criterion_order` int(11) NOT NULL,
  `criterion_name` varchar(150) NOT NULL,
  `weight` decimal(6,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- (data removed)

-- --------------------------------------------------------

--
-- Table structure for table `exam_submissions`
--

CREATE TABLE `exam_submissions` (
  `submission_id` int(11) NOT NULL,
  `exam_id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `submission_status` enum('Pending','Uploaded','OCR_Processing','OCR_Completed','NLP_Processing','Graded','Released','Failed') NOT NULL DEFAULT 'Pending',
  `final_score` decimal(6,2) DEFAULT NULL,
  `submitted_at` timestamp NULL DEFAULT NULL,
  `graded_at` timestamp NULL DEFAULT NULL,
  `essay_pages_json` longtext DEFAULT NULL,
  `essay_pages_ocr_json` longtext DEFAULT NULL,
  `page1_path` varchar(500) DEFAULT NULL,
  `page2_path` varchar(500) DEFAULT NULL,
  `student_filename` varchar(255) DEFAULT NULL,
  `easyocr_text` longtext DEFAULT NULL,
  `ollama_text` longtext DEFAULT NULL,
  `combined_ocr_text` longtext DEFAULT NULL,
  `omr_result_json` longtext DEFAULT NULL,
  `processing_metadata_json` longtext DEFAULT NULL,
  `page1_ocr_text` longtext DEFAULT NULL,
  `page2_ocr_text` longtext DEFAULT NULL,
  `mcq_score` decimal(6,2) DEFAULT NULL,
  `essay_score` decimal(6,2) DEFAULT NULL,
  `max_score` decimal(6,2) DEFAULT NULL,
  `scores_released` tinyint(1) NOT NULL DEFAULT 0,
  `released_at` timestamp NULL DEFAULT NULL,
  `released_by` int(11) DEFAULT NULL,
  `is_locked` tinyint(1) NOT NULL DEFAULT 0,
  `processed_at` timestamp NULL DEFAULT NULL,
  `attempt_count` int(11) NOT NULL DEFAULT 0,
  `uploaded_by` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- (data removed)

-- --------------------------------------------------------

--
-- Table structure for table `security_log`
--

CREATE TABLE `security_log` (
  `log_id` bigint(20) NOT NULL,
  `event_type` varchar(40) NOT NULL,
  `success` tinyint(1) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `actor_email` varchar(150) DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` varchar(255) DEFAULT NULL,
  `detail` varchar(500) DEFAULT NULL,
  `created_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- (data removed)

-- --------------------------------------------------------

--
-- Table structure for table `student_exam_archives`
--

CREATE TABLE `student_exam_archives` (
  `archive_id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `exam_id` int(11) NOT NULL,
  `is_archived` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- (data removed)

-- --------------------------------------------------------

--
-- Table structure for table `submission_answers`
--

CREATE TABLE `submission_answers` (
  `answer_id` int(11) NOT NULL,
  `submission_id` int(11) NOT NULL,
  `question_id` int(11) NOT NULL,
  `selected_option` char(1) DEFAULT NULL,
  `processing_status` enum('Pending','Detected','Confirmed','Ambiguous','Blank','Graded','Overridden') NOT NULL DEFAULT 'Pending',
  `is_blank` tinyint(1) NOT NULL DEFAULT 0,
  `is_ambiguous` tinyint(1) NOT NULL DEFAULT 0,
  `confidence` decimal(6,4) DEFAULT NULL,
  `best_fill_ratio` decimal(7,4) DEFAULT NULL,
  `second_fill_ratio` decimal(7,4) DEFAULT NULL,
  `option_measurements` longtext DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `answer_text` longtext DEFAULT NULL,
  `auto_score` decimal(6,2) DEFAULT NULL,
  `override_score` decimal(6,2) DEFAULT NULL,
  `override_reason` text DEFAULT NULL,
  `overridden_by` int(11) DEFAULT NULL,
  `overridden_at` timestamp NULL DEFAULT NULL,
  `max_score` decimal(6,2) DEFAULT NULL,
  `feedback_json` longtext DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- (data removed)

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` int(11) NOT NULL,
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('Professor','Student','Admin') NOT NULL,
  `profile_picture` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users` (admin only)
--

INSERT INTO `users` (`user_id`, `first_name`, `last_name`, `email`, `password_hash`, `role`, `profile_picture`, `created_at`, `updated_at`) VALUES
(4, 'Admin', 'Admin', 'admin@gmail.com', '$2b$12$idU3wTgKPrnxz6ErNs7JGuBtECQA0wVZ2JidmWWu7LbxjjlYikvya', 'Admin', NULL, '2026-09-06 06:55:05', '2026-09-06 06:55:05');

-- Indexes for dumped tables
--

--
-- Indexes for table `classes`
--
ALTER TABLE `classes`
  ADD PRIMARY KEY (`class_id`),
  ADD UNIQUE KEY `class_code` (`class_code`),
  ADD KEY `fk_class_teacher` (`teacher_id`);

--
-- Indexes for table `enrollments`
--
ALTER TABLE `enrollments`
  ADD PRIMARY KEY (`enrollment_id`),
  ADD UNIQUE KEY `class_id` (`class_id`,`student_id`),
  ADD KEY `fk_enrollment_student` (`student_id`);

--
-- Indexes for table `exams`
--
ALTER TABLE `exams`
  ADD PRIMARY KEY (`exam_id`),
  ADD KEY `fk_exam_class` (`class_id`),
  ADD KEY `fk_exam_teacher` (`teacher_id`);

--
-- Indexes for table `exam_questions`
--
ALTER TABLE `exam_questions`
  ADD PRIMARY KEY (`question_id`),
  ADD KEY `fk_v73_exam_questions_exam` (`exam_id`);

--
-- Indexes for table `exam_rubrics`
--
ALTER TABLE `exam_rubrics`
  ADD PRIMARY KEY (`rubric_id`),
  ADD KEY `fk_v73_exam_rubrics_exam` (`exam_id`),
  ADD KEY `fk_v73_exam_rubrics_question` (`question_id`);

--
-- Indexes for table `exam_submissions`
--
ALTER TABLE `exam_submissions`
  ADD PRIMARY KEY (`submission_id`),
  ADD UNIQUE KEY `exam_id` (`exam_id`,`student_id`),
  ADD KEY `fk_submission_student` (`student_id`),
  ADD KEY `idx_exam_submissions_student_released` (`student_id`,`scores_released`);

--
-- Indexes for table `security_log`
--
ALTER TABLE `security_log`
  ADD PRIMARY KEY (`log_id`),
  ADD KEY `ix_security_log_actor_email` (`actor_email`),
  ADD KEY `ix_security_log_created_at` (`created_at`);

--
-- Indexes for table `student_exam_archives`
--
ALTER TABLE `student_exam_archives`
  ADD PRIMARY KEY (`archive_id`),
  ADD UNIQUE KEY `uq_student_exam_archive_student_exam` (`student_id`,`exam_id`),
  ADD KEY `ix_student_exam_archives_student_id` (`student_id`),
  ADD KEY `ix_student_exam_archives_exam_id` (`exam_id`),
  ADD KEY `ix_student_exam_archives_archive_id` (`archive_id`);

--
-- Indexes for table `submission_answers`
--
ALTER TABLE `submission_answers`
  ADD PRIMARY KEY (`answer_id`),
  ADD UNIQUE KEY `uq_submission_question` (`submission_id`,`question_id`),
  ADD KEY `idx_submission_answers_submission_id` (`submission_id`),
  ADD KEY `idx_submission_answers_question_id` (`question_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `classes`
--
ALTER TABLE `classes`
  MODIFY `class_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT for table `enrollments`
--
ALTER TABLE `enrollments`
  MODIFY `enrollment_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT for table `exams`
--
ALTER TABLE `exams`
  MODIFY `exam_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT for table `exam_questions`
--
ALTER TABLE `exam_questions`
  MODIFY `question_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT for table `exam_rubrics`
--
ALTER TABLE `exam_rubrics`
  MODIFY `rubric_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT for table `exam_submissions`
--
ALTER TABLE `exam_submissions`
  MODIFY `submission_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT for table `security_log`
--
ALTER TABLE `security_log`
  MODIFY `log_id` bigint(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT for table `student_exam_archives`
--
ALTER TABLE `student_exam_archives`
  MODIFY `archive_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT for table `submission_answers`
--
ALTER TABLE `submission_answers`
  MODIFY `answer_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `classes`
--
ALTER TABLE `classes`
  ADD CONSTRAINT `fk_v73_classes_teacher` FOREIGN KEY (`teacher_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `enrollments`
--
ALTER TABLE `enrollments`
  ADD CONSTRAINT `fk_v73_enrollments_class` FOREIGN KEY (`class_id`) REFERENCES `classes` (`class_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_v73_enrollments_student` FOREIGN KEY (`student_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `exams`
--
ALTER TABLE `exams`
  ADD CONSTRAINT `fk_v73_exams_class` FOREIGN KEY (`class_id`) REFERENCES `classes` (`class_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_v73_exams_teacher` FOREIGN KEY (`teacher_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `exam_questions`
--
ALTER TABLE `exam_questions`
  ADD CONSTRAINT `fk_v73_exam_questions_exam` FOREIGN KEY (`exam_id`) REFERENCES `exams` (`exam_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `exam_rubrics`
--
ALTER TABLE `exam_rubrics`
  ADD CONSTRAINT `fk_v73_exam_rubrics_exam` FOREIGN KEY (`exam_id`) REFERENCES `exams` (`exam_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_v73_exam_rubrics_question` FOREIGN KEY (`question_id`) REFERENCES `exam_questions` (`question_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `exam_submissions`
--
ALTER TABLE `exam_submissions`
  ADD CONSTRAINT `fk_v73_submissions_exam` FOREIGN KEY (`exam_id`) REFERENCES `exams` (`exam_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_v73_submissions_student` FOREIGN KEY (`student_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `student_exam_archives`
--
ALTER TABLE `student_exam_archives`
  ADD CONSTRAINT `student_exam_archives_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `student_exam_archives_ibfk_2` FOREIGN KEY (`exam_id`) REFERENCES `exams` (`exam_id`) ON DELETE CASCADE;

--
-- Constraints for table `submission_answers`
--
ALTER TABLE `submission_answers`
  ADD CONSTRAINT `fk_v73_submission_answers_question` FOREIGN KEY (`question_id`) REFERENCES `exam_questions` (`question_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_v73_submission_answers_submission` FOREIGN KEY (`submission_id`) REFERENCES `exam_submissions` (`submission_id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
