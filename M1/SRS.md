# Software Requirements Specification for MakerLoan

Version 0.1 (draft)
Prepared by: TODO
German International University, Winter 2026

## Revision History

| Name | Date | Reason For Changes | Version |
|------|------|--------------------|---------|
|      |      |                    |         |

## 1. Introduction

### 1.1 Purpose
### 1.2 Document Conventions
### 1.3 Intended Audience and Reading Suggestions
### 1.4 Product Scope
### 1.5 References

## 2. Overall Description

### 2.1 Product Perspective
### 2.2 Product Functions
### 2.3 User Classes and Characteristics
### 2.4 Operating Environment
### 2.5 Design and Implementation Constraints
### 2.6 User Documentation
### 2.7 Assumptions and Dependencies

## 3. External Interface Requirements

### 3.1 User Interfaces
### 3.2 Hardware Interfaces
### 3.3 Software Interfaces
### 3.4 Communications Interfaces

## 4. System Features

### F1:
### F2:
### F3: ### F3: Item Status and Location Tracking
This feature allows staff to see where an item is and who currently has it, solving the issue of lost equipment and manual tracking. 

| ID | Requirement Description | Classification | Feature | Traceability |
| :--- | :--- | :--- | :--- | :--- |
| **R07** | The system shall allow authorized loan desk staff to view the current status (Available, Reserved, On Loan, Retired) and physical location of any item in the makerspace catalog. | FR | F3 | Case Problem: "Staff often do not know where an item is". <br> BG1. |
| **R08** | When a check-in or check-out action is completed, the system shall update the item's status and location in the database within 5 seconds. | NFR | F3 | Case Problem: "know at any time where each item is". <br> BG1. |
| **R09** | The system shall record a timestamp and the responsible staff member's ID every time an equipment item's status or location is modified. | FR | F3 | Case Problem: "who is responsible for it". <br> BG1. |
### F4:
### F5:

## 5. Other Nonfunctional Requirements

### 5.1 Performance Requirements
### 5.2 Safety Requirements
### 5.3 Security Requirements
### 5.4 Software Quality Attributes
### 5.5 Business Rules

## 6. Other Requirements

## Appendix A: Glossary
## Appendix B: Analysis Models

Member 3: ### Traceability Matrix

| Requirement | Prototype UI / Endpoint |
| :--- | :--- |
| **R07** | `GET /api/tracking/:id` <br> Frontend: F3Page.tsx (View Equipment Box) |
| **R08** | `PATCH /api/tracking/:id` <br> Frontend: F3Page.tsx (Update Status Form) |
| **R09** | `PATCH /api/tracking/:id` (Mongoose `timestamps: true` logs the update) |
## Appendix C: To Be Determined List
