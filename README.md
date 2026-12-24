# Multi-Tenant Inventory Management System

A web-based inventory management application built using Django REST Framework and React. It allows companies to manage products, warehouses, suppliers, stock levels, and stock movements.

## Technologies Used

**Backend**
- Python
- Django
- Django REST Framework
- PostgreSQL

**Frontend**
- React.js
- Vite
- JavaScript
- HTML
- CSS

## Features

- User registration and JWT authentication
- Company-based data separation (Multi-Tenancy)
- Product management (Add, View, Edit, Delete)
- Warehouse management
- Supplier management
- Stock management
- Stock movements:
  - Purchase In
  - Sale Out
  - Transfer
  - Adjustment
  - Return
- Low stock report
- Inventory valuation report
- Stock movement history
- Prevention of negative stock
- Dashboard with inventory summaries

## Project Structure

```text
MultiTenantInventory/
├── accounts/
├── config/
├── inventory/
├── frontend/
├── manage.py
├── requirements.txt
└── README.md
```

## Backend Setup

1. Clone the repository:

```bash
git clone https://github.com/BinayaKBinoy/MultiTenantInventory.git
cd MultiTenantInventory
```

2. Create a virtual environment:

```bash
python -m venv venv
```

3. Activate the virtual environment:

```bash
venv\Scripts\activate
```

4. Install dependencies:

```bash
pip install -r requirements.txt
```

5. Apply migrations:

```bash
python manage.py migrate
```

6. Start the Django server:

```bash
python manage.py runserver
```

Backend URL: `http://127.0.0.1:8000/`

## Frontend Setup

1. Open a new terminal.
2. Navigate to the frontend folder:

```bash
cd frontend
```

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

## Running Tests

Run the backend tests using:

```bash
python manage.py test inventory
```

## Author

**Binaya K Binoy**

GitHub: https://github.com/BinayaKBinoy