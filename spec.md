# Finance Tracker

## Current State
New project. No existing application files.

## Requested Changes (Diff)

### Add
- Authorization system (login/register) so user can access data from multiple devices
- **Deposits section (Вклады)**: add/edit/delete entries with fields: bank name, deposit amount, interest rate, start date, end date
- **Credits & Installments section (Кредиты и рассрочки)**: add/edit/delete entries with fields: name/description, bank name, total amount, mandatory payment amount, payment date (monthly), end date
- **Utility payments section (Коммунальные платежи)**: add/edit/delete monthly utility entries with fields: service name, amount, due date (day of month); ability to mark each month's payment as paid/unpaid
- **Reminders**: visual indicators (badges/warnings) for payments due within 4 days
- **Dashboard**: summary view showing upcoming payments across all sections within 4 days
- Dates visible in all lists

### Modify
- N/A

### Remove
- N/A

## Implementation Plan
1. Backend: user auth via authorization component; Motoko actors for Deposits, Credits, UtilityPayments with CRUD operations; reminder logic returning items due within 4 days
2. Frontend: mobile-first layout with bottom navigation (Dashboard, Deposits, Credits, Utilities); forms for adding/editing each record type; due-soon badges on list items; mark-as-paid toggle for utilities
