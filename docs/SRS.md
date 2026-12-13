# Software Requirements Specification (SRS)

Project: StockIt Inventory Management System  
Document Type: IEEE-style SRS  
Version: 1.1  
Date: 12 November 2026

## 1. Introduction

### 1.1 Purpose

This document specifies the software requirements for StockIt, a web-based inventory management system designed for small businesses. The purpose of this specification is to define the system's functional behavior, user interactions, interfaces, constraints, and quality attributes so that the project team can implement and validate the application consistently.

### 1.2 Product Scope

StockIt provides a browser-based platform for managing product catalogs, stock levels, suppliers, customers, purchase orders, sales orders, reports, and employee permissions. The system helps administrators and authorized employees track inventory accurately, prevent overselling, record stock movement history, and maintain a controlled access environment for business data.

The scope of the current project includes:
- User registration and login
- Password recovery through a security question
- Product catalog management
- Category management
- Inventory monitoring and stock adjustment
- Purchase and sales order processing
- Supplier and customer directories
- Stock movement ledger and operational reporting
- Employee and permission management
- Audit logging and settings management

The scope excludes payment processing, invoicing, accounting, barcode scanning, and external messaging integrations.

### 1.3 Definitions, Acronyms, and Abbreviations

- Administrator: Account owner with full access to the business account and all management modules.
- Employee: Team member with limited access based on assigned permissions.
- HSN: Product identification code used within a business account.
- JWT: JSON Web Token used for API authentication.
- SRS: Software Requirements Specification.
- Stock movement: A record that captures increases or decreases in inventory due to purchases, sales, or manual adjustments.
- Permission level: Access mode assigned to an employee for a module: none, read, or write.

### 1.4 References

- README.md
- docs/PROJECT_REPORT.md
- docs/TESTING.md
- server/db/ migration files
- server/routes/ API route definitions

### 1.5 Overview

The remainder of this document describes the overall system context, user classes, functional requirements, external interfaces, and non-functional requirements for the StockIt solution. The requirements are written in a manner consistent with IEEE SRS conventions and are intended to guide design, implementation, and validation.

## 2. Overall Description

### 2.1 Product Perspective

StockIt is a three-tier application composed of a browser-based React client, an Express API, and a PostgreSQL database. The client communicates with the server over HTTP using JSON payloads. The server enforces authentication, authorization, validation, and data ownership rules before updating database state.

The system acts as an isolated business inventory manager for each user account. All records are scoped to the owning account, which prevents cross-account data exposure.

### 2.2 Product Functions

The system shall support the following primary functions:
- Account registration and secure authentication
- Password change and recovery by security answer
- Product creation, update, search, and deletion
- Category creation and validation before deletion
- Inventory tracking and stock status classification
- Manual stock adjustment with a reason
- Supplier and customer record maintenance
- Purchase order recording and stock increase
- Sales order recording and stock decrease with oversell prevention
- Ledger of stock changes and summary reports
- Employee role and permission administration
- Activity logging and account settings

### 2.3 User Classes and Characteristics

#### 2.3.1 Administrator
The administrator owns the business account and has full access to management functions. The administrator is responsible for account configuration, employee access control, and operational oversight.

#### 2.3.2 Employee
An employee has access only to modules and actions explicitly authorized by the administrator. Employees may be required to update their password before using protected features.

### 2.4 Operating Environment

The system is intended to operate in a standard web environment with:
- A modern desktop or mobile browser
- React and Vite on the front end
- Node.js and Express on the server
- PostgreSQL as the relational database
- JWT-based authentication and bcrypt password hashing

### 2.5 Design and Implementation Constraints

- The system shall use a client-server architecture.
- The system shall store account-owned data in PostgreSQL.
- The system shall enforce authorization on the server rather than relying only on UI hiding of features.
- Database schema changes shall be handled through sequential numbered migrations.
- Data operations affecting inventory shall be transactional and atomic.

### 2.6 Assumptions and Dependencies

- The server can access a configured PostgreSQL instance.
- The client can communicate with the API over the configured network.
- Each business account contains at least one administrator.
- Permissions are assigned and maintained by the administrator.
- System time is sufficiently synchronized for time-sensitive reporting.

## 3. Requirements

### 3.1 Functional Requirements

#### 3.1.1 Authentication and Account Management

- FR-01: The system shall allow a user to register a new administrator account by providing a full name, email, password, and security question answer.
- FR-02: The system shall enforce password validation rules requiring at least eight characters, an uppercase letter, a number, and a special character.
- FR-03: The system shall authenticate users using their email and password and return a JWT upon successful login.
- FR-04: The system shall allow a signed-in user to sign out and clear the local session.
- FR-05: The system shall allow a user to recover a forgotten password by verifying the configured security answer and setting a compliant replacement password.
- FR-06: The system shall store passwords and security answers as bcrypt hashes rather than plaintext.
- FR-07: The system shall allow a signed-in administrator to update profile information and change the stored password or security question answer after successful validation.

#### 3.1.2 Product Catalog and Categories

- FR-08: The system shall allow authorized users to create, retrieve, search, update, and delete products.
- FR-09: The system shall require each product to store a unique HSN code within an account, product name, category, price, GST, discount, stock quantity, and threshold information.
- FR-10: The system shall reject invalid product data such as negative prices, negative stock, invalid percentage values, or impossible expiry dates.
- FR-11: The system shall allow authorized users to create, view, rename, and delete categories.
- FR-12: The system shall prevent category deletion when products still reference that category.
- FR-13: The system shall support case-insensitive search by product name, HSN code, and category.

#### 3.1.3 Inventory Management

- FR-14: The system shall display inventory summary indicators including total products, healthy stock, low stock, and out-of-stock products.
- FR-15: The system shall classify products as low stock or out of stock based on stock threshold and zero-stock conditions.
- FR-16: The system shall allow authorized users to adjust stock with a valid quantity and a reason.
- FR-17: The system shall create a stock movement record for any non-zero adjustment and update the relevant inventory metadata.
- FR-18: The system shall display stock alerts for low-stock and soon-to-expire items.

#### 3.1.4 Suppliers and Customers

- FR-19: The system shall allow authorized users to maintain supplier records with contact and product association data.
- FR-20: The system shall allow authorized users to maintain customer records with contact details.
- FR-21: The system shall prevent deletion of a supplier or customer record when it is still connected to active business transactions.

#### 3.1.5 Purchase Orders and Sales Orders

- FR-22: The system shall allow authorized users to create purchase orders with one or more product line items.
- FR-23: The system shall add the ordered quantities to stock when a purchase order is successfully saved.
- FR-24: The system shall reject invalid purchase orders that contain missing items, invalid quantities, negative costs, or products outside the current account.
- FR-25: The system shall allow authorized users to create sales orders with one or more product line items.
- FR-26: The system shall decrement inventory when a sales order is saved, provided the requested quantity is available.
- FR-27: The system shall reject any sales order that would cause stock to go below zero.
- FR-28: The system shall process purchase and sales order operations as atomic transactions so that all related changes succeed together or none do.
- FR-29: The system shall allow authorized users to delete purchase or sales orders and reverse their stock effects when valid.

#### 3.1.6 Stock Movement Ledger and Reporting

- FR-30: The system shall maintain a stock movement ledger for purchases, sales, and manual adjustments.
- FR-31: The ledger shall show movement type, quantity, date, reason, and actor where available.
- FR-32: The system shall provide reporting features for sales totals, purchase totals, order counts, top-selling products, and stock health.

#### 3.1.7 Team Members, Permissions, and Activity Logs

- FR-33: The system shall allow the administrator to create and maintain an account-scoped team roster.
- FR-34: The system shall allow the administrator to assign employee login credentials and role-based module permissions.
- FR-35: The system shall enforce module permissions on the server for every protected action.
- FR-36: The system shall record create, update, and delete actions in an activity log with the responsible actor and action details.
- FR-37: The activity log and team administration features shall be restricted to administrators.

#### 3.1.8 Settings and Preferences

- FR-38: The system shall allow an administrator to update profile information, password, and security question configuration.
- FR-39: The system shall allow an administrator to configure account preferences such as preferred currency symbol and low-stock alert status.

### 3.2 Performance Requirements

- PR-01: The system shall respond to standard product, category, and order requests within a reasonable time for typical user interactions on a local deployment environment.
- PR-02: Inventory calculations and reporting shall complete without causing user-visible blocking during normal business operations.

### 3.3 Security Requirements

- SR-01: The system shall protect user passwords and security answers using secure hashing.
- SR-02: The system shall validate all incoming requests and reject unauthorized access attempts.
- SR-03: The system shall enforce account ownership checks so that users cannot access or modify another account's records.
- SR-04: All protected endpoints shall verify JWT tokens and role-specific permissions on the server.

### 3.4 Software Quality Attributes

- QA-01: Usability: The UI shall provide clear forms, validation feedback, and responsive layout support.
- QA-02: Reliability: Invalid requests shall produce structured error responses without exposing internal stack traces.
- QA-03: Maintainability: The system shall use modular structure and numbered database migrations.
- QA-04: Testability: The system shall support automated unit, API, and browser-based validation.
- QA-05: Portability: The client shall run in modern standards-compliant browsers, and the server shall run in a typical Node.js environment.

## 4. External Interface Requirements

### 4.1 User Interfaces

The system shall provide a responsive web interface for authentication, dashboard navigation, product management, inventory control, orders, reports, employee administration, settings, and audit logs. All forms shall provide validation messages and success/error feedback.

### 4.2 Software Interfaces

- The client shall call the Express API using HTTP/HTTPS with JSON payloads.
- The API shall use JWT bearer tokens for authenticated requests.
- The server shall use parameterized SQL queries to interact with PostgreSQL.

### 4.3 Communications Interfaces

The system shall support local development and deployment environments with configurable origin and CORS settings. Production deployment shall use a secure configuration appropriate for the target environment.

## 5. System Features and Use Cases

### 5.1 Use Case: Record a Purchase

- Primary actor: Administrator or authorized employee
- Preconditions: User is authenticated and has purchase order write permission.
- Basic flow: The user enters supplier and product details, submits the purchase order, and the system validates the data, records the order, updates stock, and records a movement event.
- Alternative flow: If any line item is invalid, the system rejects the entire purchase without applying partial stock changes.

### 5.2 Use Case: Record a Sale

- Primary actor: Administrator or authorized employee
- Preconditions: User is authenticated and has sales order write permission.
- Basic flow: The user enters customer and product details, submits the sales order, and the system checks availability, updates stock, and records the transaction.
- Alternative flow: If the requested quantity exceeds available stock, the system rejects the order and retains the original stock values.

### 5.3 Use Case: Manage Employee Access

- Primary actor: Administrator
- Preconditions: User is authenticated and has administrative authority.
- Basic flow: The administrator creates or updates an employee record, assigns permissions, and saves the configuration.
- Postcondition: Subsequent API requests enforce the new permissions.

### 5.4 Use Case: Recover Password

- Primary actor: User
- Preconditions: The account exists and has a configured security question.
- Basic flow: The user provides the email and answers the security question, then enters a compliant new password.
- Postcondition: The password is updated and the user can sign in with the new credentials.

## 6. Non-Functional Requirements

- NFR-01: The system shall store sensitive values, including passwords and security answers, as secure hashes.
- NFR-02: The system shall use database transactions for inventory-changing operations.
- NFR-03: The system shall prevent creation or modification of data outside the current account scope.
- NFR-04: The application shall provide clear validation messages and status feedback to end users.
- NFR-05: The system shall support responsive access across standard desktop and mobile browser viewports.
- NFR-06: The codebase shall remain modular and maintainable through feature-based organization and migration-based schema evolution.

## 7. Other Requirements

### 7.1 Data Integrity Rules

- Every business record shall be associated with the owning account.
- Product quantity, threshold, and price values shall not be negative.
- Percentage values shall remain within the valid range of 0 to 100.
- A sale shall never reduce stock below zero.
- An order and its associated changes shall be committed or rolled back atomically.

### 7.2 Business Rules

- A category may be deleted only if it is not assigned to any product.
- A duplicate HSN code shall be disallowed within the same account.
- Stock alerts shall update based on threshold and expiry conditions.
- Employees shall receive only the permissions assigned by the administrator.

## 8. Acceptance Criteria

The project will be considered complete when:
- Users can register and sign in successfully.
- Product, category, supplier, customer, order, and stock workflows operate correctly.
- Overselling is prevented and stock changes are transaction-safe.
- Reports and movement logs are available and accurate.
- Employee permissions are enforced by the server.
- Automated unit, API, browser, and black-box tests pass successfully.

## 9. Appendix A: Summary of Major Modules

- Authentication Module
- Product and Category Module
- Inventory Module
- Supplier and Customer Module
- Purchase and Sales Order Module
- Stock Movement and Reports Module
- Team Member and Permission Module
- Activity Log and Settings Module

This document is intended to serve as the formal IEEE-style specification for the StockIt project and to guide implementation and validation for the current release.
