# Capability: Content Management

## Purpose

A lightweight CMS for managing store content without touching code. Admins can update the homepage hero, about page, and FAQ sections with live preview that makes content editing feel like magic rather than a chore.

## Requirements

### Requirement: Homepage Hero Management
The system SHALL provide admin interfaces for managing homepage hero content including headline, subheadline, call-to-action button, and background image with live preview.

#### Scenario: Edit hero content
- **WHEN** an admin modifies hero text fields
- **THEN** a live preview panel updates in real-time showing exactly how the storefront will appear

#### Scenario: Publish hero changes
- **WHEN** an admin clicks "Publish" after editing hero content
- **THEN** changes go live immediately with a satisfying "Published!" toast, and the preview panel shows a "Live" badge

#### Scenario: Schedule hero content
- **WHEN** an admin sets a future publish date for hero content
- **THEN** the content is saved as scheduled with a clear indicator showing when it will go live

### Requirement: About Page Editing
The system SHALL provide rich text editing for the about page with markdown support, WYSIWYG toggle, and image embedding capabilities.

#### Scenario: Edit with markdown
- **WHEN** an admin writes content in markdown mode
- **THEN** they see syntax highlighting and can toggle to rendered preview with a keyboard shortcut

#### Scenario: Switch to WYSIWYG mode
- **WHEN** an admin toggles to WYSIWYG editing
- **THEN** the content displays in a formatted editor with toolbar controls for headings, lists, links, and images

#### Scenario: Embed images in content
- **WHEN** an admin drags an image into the editor
- **THEN** the image uploads automatically, inserts at cursor position, and displays inline with resize handles

### Requirement: FAQ Page Management
The system SHALL provide interfaces for creating and organizing FAQ entries with category grouping, search functionality, and drag-to-reorder.

#### Scenario: Add FAQ entry
- **WHEN** an admin creates a new FAQ question and answer
- **THEN** the entry appears in the list with expand/collapse preview and is immediately available on the storefront

#### Scenario: Organize FAQ categories
- **WHEN** an admin assigns FAQs to categories and reorders them
- **THEN** the FAQ page on the storefront reflects the new organization instantly after publish

#### Scenario: Search FAQs in admin
- **WHEN** an admin searches FAQs by keyword
- **THEN** matching questions and answers are filtered with highlighted search terms

### Requirement: Content Preview System
The system SHALL provide side-by-side preview capabilities showing how edited content will appear on the live storefront across desktop and mobile viewports.

#### Scenario: Desktop preview
- **WHEN** an admin is editing any content page
- **THEN** a preview panel shows the current state as it will render on desktop browsers

#### Scenario: Mobile preview toggle
- **WHEN** an admin clicks the mobile preview button
- **THEN** the preview panel resizes to mobile dimensions with device frame indicators

#### Scenario: Preview unsaved changes
- **WHEN** an admin has unsaved edits
- **THEN** the preview shows pending changes with a visual indicator distinguishing them from published content
