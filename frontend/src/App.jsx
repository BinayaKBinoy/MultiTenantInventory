import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

function App() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [token, setToken] = useState(localStorage.getItem('access'))
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [data, setData] = useState({
    products: [],
warehouses: [],
stocks: [],
suppliers: [],
movements: [],
lowStock: [],
valuation: 0
  })

  const [productForm, setProductForm] = useState({
  name: '',
  sku: '',
  category: '',
  unit: 'Kg',
  cost_price: '',
  selling_price: '',
  reorder_level: '',
  barcode: ''
})

const [message, setMessage] = useState('')
const [editingProductId, setEditingProductId] = useState(null)
const [warehouseForm, setWarehouseForm] = useState({
  name: '',
  location: ''
})

const [warehouseMessage, setWarehouseMessage] = useState('')
const [supplierForm, setSupplierForm] = useState({
  name: '',
  contact_person: '',
  email: '',
  phone: ''
})
const [supplierMessage, setSupplierMessage] = useState('')
const [movementForm, setMovementForm] = useState({
  product: '',
  warehouse: '',
  movement_type: 'PURCHASE_IN',
  quantity: '',
  reference: ''
})

const [movementMessage, setMovementMessage] = useState('')
const [transferForm, setTransferForm] = useState({
  product: '',
  from_warehouse: '',
  to_warehouse: '',
  quantity: ''
})
const [stockForm, setStockForm] = useState({
  product: '',
  warehouse: '',
  quantity: ''
})
  const api = axios.create({
    baseURL: '/api/v1/inventory/',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

  const login = async (e) => {
    e.preventDefault()
    setError('')

    try {
      const response = await axios.post(
        '/api/v1/accounts/login/',
        { username, password }
      )

      localStorage.setItem('access', response.data.access)
      setToken(response.data.access)
    } catch {
      setError('Invalid username or password')
    }
  }
const handleEditProduct = (product) => {
  setEditingProductId(product.id)

  setProductForm({
    name: product.name,
    sku: product.sku,
    category: product.category || '',
    unit: product.unit,
    cost_price: product.cost_price,
    selling_price: product.selling_price,
    reorder_level: product.reorder_level,
    barcode: product.barcode || ''
  })

  setMessage('Editing product: ' + product.name)
}

const deleteProduct = async (productId) => {
  const confirmDelete = window.confirm(
    'Are you sure you want to delete this product?'
  )

  if (!confirmDelete) return

  try {
    await api.delete(`products/${productId}/`)

    setMessage('Product deleted successfully!')

    const response = await api.get('products/')

    setData((previous) => ({
      ...previous,
      products: response.data
    }))
  } catch (err) {
    setMessage(
      JSON.stringify(err.response?.data || 'Unable to delete product')
    )
  }
}
const handleWarehouseChange = (e) => {
  setWarehouseForm({
    ...warehouseForm,
    [e.target.name]: e.target.value
  })
}
const handleStockChange = (e) => {
  setStockForm({
    ...stockForm,
    [e.target.name]: e.target.value
  })
}

const addStock = async (e) => {
  e.preventDefault()

  try {
    await api.post('stocks/', {
      product: stockForm.product,
      warehouse: stockForm.warehouse,
      quantity: stockForm.quantity
    })

    setWarehouseMessage('Stock added successfully!')

    setStockForm({
      product: '',
      warehouse: '',
      quantity: ''
    })

    const response = await api.get('stocks/')

    setData((previous) => ({
      ...previous,
      stocks: response.data
    }))
  } catch (err) {
    setWarehouseMessage(
      JSON.stringify(err.response?.data || 'Unable to add stock')
    )
  }
}
const addWarehouse = async (e) => {
  e.preventDefault()
  setWarehouseMessage('')

  try {
    await api.post('warehouses/', warehouseForm)

    setWarehouseMessage('Warehouse added successfully!')

    setWarehouseForm({
      name: '',
      location: ''
    })

    const response = await api.get('warehouses/')

    setData((previous) => ({
      ...previous,
      warehouses: response.data
    }))
  } catch (err) {
    setWarehouseMessage(
      JSON.stringify(err.response?.data || 'Unable to add warehouse')
    )
  }
}
const handleMovementChange = (e) => {
  setMovementForm({
    ...movementForm,
    [e.target.name]: e.target.value
  })
}
const handleSupplierChange = (e) => {
  setSupplierForm({
    ...supplierForm,
    [e.target.name]: e.target.value
  })
}
const addSupplier = async (e) => {
  e.preventDefault()
  setSupplierMessage('')

  try {
    await api.post('suppliers/', supplierForm)
    setSupplierMessage('Supplier added successfully!')

    setSupplierForm({
      name: '',
      contact_person: '',
      email: '',
      phone: ''
    })

    const response = await api.get('suppliers/')
    setData((previous) => ({
      ...previous,
      suppliers: response.data
    }))
  } catch (err) {
    setSupplierMessage(
      JSON.stringify(err.response?.data || 'Unable to add supplier')
    )
  }
}
const handleTransferChange = (e) => {
  setTransferForm({
    ...transferForm,
    [e.target.name]: e.target.value
  })
}

const transferStock = async (e) => {
  e.preventDefault()

  try {
    await api.post('movements/transfer/', transferForm)

    setMovementMessage('Stock transferred successfully!')

    setTransferForm({
      product: '',
      from_warehouse: '',
      to_warehouse: '',
      quantity: ''
    })

    const [stockResponse, movementResponse] = await Promise.all([
      api.get('stocks/'),
      api.get('movements/')
    ])

    setData((previous) => ({
      ...previous,
      stocks: stockResponse.data,
      movements: movementResponse.data
    }))
  } catch (err) {
    setMovementMessage(
      JSON.stringify(err.response?.data || 'Transfer failed')
    )
  }
}
const addMovement = async (e) => {
  e.preventDefault()

  try {
    if (movementForm.movement_type === 'TRANSFER') {
      setMovementMessage(
        'Transfer requires source and destination warehouses. We will add these fields next.'
      )
      return
    }

    await api.post('movements/', movementForm)

    setMovementMessage('Stock movement added successfully!')

    setMovementForm({
      product: '',
      warehouse: '',
      movement_type: 'PURCHASE_IN',
      quantity: '',
      reference: ''
    })

    const [movementResponse, stockResponse] = await Promise.all([
      api.get('movements/'),
      api.get('stocks/')
    ])

    setData((previous) => ({
      ...previous,
      movements: movementResponse.data,
      stocks: stockResponse.data
    }))
  } catch (err) {
    setMovementMessage(
      JSON.stringify(err.response?.data || 'Unable to add movement')
    )
  }
}
const handleProductChange = (e) => {
  setProductForm({
    ...productForm,
    [e.target.name]: e.target.value
  })
}
const addProduct = async (e) => {
  e.preventDefault()
  setMessage('')

  try {
    if (editingProductId) {
  await api.put(`products/${editingProductId}/`, productForm)
  setMessage('Product updated successfully!')
  setEditingProductId(null)
} else {
  await api.post('products/', productForm)
  setMessage('Product added successfully!')
}

    setProductForm({
      name: '',
      sku: '',
      category: '',
      unit: 'Kg',
      cost_price: '',
      selling_price: '',
      reorder_level: '',
      barcode: ''
    })

    const response = await api.get('products/')
    setData((previous) => ({
      ...previous,
      products: response.data
    }))
  } catch (err) {
    setMessage(
      JSON.stringify(err.response?.data || 'Unable to add product')
    )
  }
}
  const logout = () => {
    localStorage.removeItem('access')
    setToken(null)
  }

  useEffect(() => {
    if (!token) return

    const loadDashboard = async () => {
      setLoading(true)

      try {
        const results = await Promise.all([
          api.get('products/'),
          api.get('warehouses/'),
          api.get('stocks/'),
          api.get('suppliers/'),
          api.get('movements/'),
          api.get('stocks/low-stock/'),
          api.get('reports/valuation/')
        ])

        setData({
          products: results[0].data,
warehouses: results[1].data,
stocks: results[2].data,
suppliers: results[3].data,
movements: results[4].data,
lowStock: results[5].data,
valuation: results[6].data.total_inventory_value
        })
      } catch (err) {
        if (err.response?.status === 401) {
          logout()
          setError('Session expired. Please login again.')
        } else {
          setError('Unable to load dashboard data.')
        }
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [token])

  if (!token) {
    return (
      <div className="login-container">
        <div className="login-box">
          <h1>InventoryPro</h1>
          <p>Multi-Tenant Inventory Management</p>

          <form onSubmit={login}>
            <label>Username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && <p className="error">{error}</p>}

            <button type="submit">Login</button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="dashboard">
      <header>
        <h2>InventoryPro</h2>
        <button onClick={logout}>Logout</button>
      </header>

      <main>
        <h1>Inventory Dashboard</h1>
        <p>Overview of your inventory management system.</p>
<section className="table-section">
  <h2>Add New Product</h2>
<section className="table-section">
  <h2>Add New Warehouse</h2>

  {warehouseMessage && <p>{warehouseMessage}</p>}

  <form className="product-form" onSubmit={addWarehouse}>
    <input
      name="name"
      placeholder="Warehouse Name"
      value={warehouseForm.name}
      onChange={handleWarehouseChange}
      required
    />

    <input
      name="location"
      placeholder="Location"
      value={warehouseForm.location}
      onChange={handleWarehouseChange}
      required
    />

    <button type="submit">Add Warehouse</button>
  </form>
</section>
<section className="form-section">
  <h2>Stock Movement</h2>

  <form onSubmit={addMovement}>
    <select
      name="product"
      value={movementForm.product}
      onChange={handleMovementChange}
      required
    >
      <option value="">Select Product</option>
      {data.products.map((product) => (
        <option key={product.id} value={product.id}>
          {product.name}
        </option>
      ))}
    </select>

    <select
      name="warehouse"
      value={movementForm.warehouse}
      onChange={handleMovementChange}
      required
    >
      <option value="">Select Warehouse</option>
      {data.warehouses.map((warehouse) => (
        <option key={warehouse.id} value={warehouse.id}>
          {warehouse.name}
        </option>
      ))}
    </select>

    <select
      name="movement_type"
      value={movementForm.movement_type}
      onChange={handleMovementChange}
    >
      <option value="PURCHASE_IN">Purchase In</option>
      <option value="SALE_OUT">Sale Out</option>
      <option value="TRANSFER">Transfer</option>
      <option value="ADJUSTMENT">Adjustment</option>
      <option value="RETURN">Return</option>
    </select>

    <input
      type="number"
      name="quantity"
      placeholder="Quantity"
      value={movementForm.quantity}
      onChange={handleMovementChange}
      min="0.01"
      step="0.01"
      required
    />

    <input
      type="text"
      name="reference"
      placeholder="Reference (Optional)"
      value={movementForm.reference}
      onChange={handleMovementChange}
    />

    <button type="submit">Add Movement</button>
  </form>

  {movementMessage && <p>{movementMessage}</p>}
</section>

{movementForm.movement_type === 'TRANSFER' && (
  <section className="form-section">
    <h2>Transfer Stock</h2>

    <form onSubmit={transferStock}>
      <select
        name="product"
        value={transferForm.product}
        onChange={handleTransferChange}
        required
      >
        <option value="">Select Product</option>
        {data.products.map((product) => (
          <option key={product.id} value={product.id}>
            {product.name}
          </option>
        ))}
      </select>

      <select
        name="from_warehouse"
        value={transferForm.from_warehouse}
        onChange={handleTransferChange}
        required
      >
        <option value="">Source Warehouse</option>
        {data.warehouses.map((warehouse) => (
          <option key={warehouse.id} value={warehouse.id}>
            {warehouse.name}
          </option>
        ))}
      </select>

      <select
        name="to_warehouse"
        value={transferForm.to_warehouse}
        onChange={handleTransferChange}
        required
      >
        <option value="">Destination Warehouse</option>
        {data.warehouses.map((warehouse) => (
          <option key={warehouse.id} value={warehouse.id}>
            {warehouse.name}
          </option>
        ))}
      </select>

      <input
        type="number"
        name="quantity"
        placeholder="Transfer Quantity"
        value={transferForm.quantity}
        onChange={handleTransferChange}
        min="0.01"
        step="0.01"
        required
      />

      <button type="submit">Transfer Stock</button>
    </form>
  </section>
)}
<section className="table-section">
  <h2>Stock Movement History</h2>

  <table>
    <thead>
      <tr>
        <th>Product</th>
        <th>Warehouse</th>
        <th>Movement Type</th>
        <th>Quantity</th>
        <th>Reference</th>
        <th>Date</th>
      </tr>
    </thead>

    <tbody>
      {data.movements.map((movement) => (
        <tr key={movement.id}>
          <td>
            {data.products.find(
              (p) => p.id === movement.product
            )?.name || movement.product}
          </td>

          <td>
            {data.warehouses.find(
              (w) => w.id === movement.warehouse
            )?.name || movement.warehouse}
          </td>

          <td>{movement.movement_type}</td>
          <td>{movement.quantity}</td>
          <td>{movement.reference}</td>
          <td>{new Date(movement.created_at).toLocaleString()}</td>
        </tr>
      ))}
    </tbody>
  </table>
</section>

<section className="table-section">
  <h2>Add New Supplier</h2>
  {supplierMessage && <p>{supplierMessage}</p>}
  <form className="product-form" onSubmit={addSupplier}>
    <input name="name" placeholder="Supplier Name" value={supplierForm.name} onChange={handleSupplierChange} required />
    <input name="contact_person" placeholder="Contact Person" value={supplierForm.contact_person} onChange={handleSupplierChange} />
    <input type="email" name="email" placeholder="Email" value={supplierForm.email} onChange={handleSupplierChange} />
    <input name="phone" placeholder="Phone" value={supplierForm.phone} onChange={handleSupplierChange} />
    <button type="submit">Add Supplier</button>
  </form>
</section>

<section className="table-section">
  <h2>Add Stock</h2>

  <form className="product-form" onSubmit={addStock}>
    <select
      name="product"
      value={stockForm.product}
      onChange={handleStockChange}
      required
    >
      <option value="">Select Product</option>
      {data.products.map((product) => (
        <option key={product.id} value={product.id}>
          {product.name}
        </option>
      ))}
    </select>

    <select
      name="warehouse"
      value={stockForm.warehouse}
      onChange={handleStockChange}
      required
    >
      <option value="">Select Warehouse</option>
      {data.warehouses.map((warehouse) => (
        <option key={warehouse.id} value={warehouse.id}>
          {warehouse.name}
        </option>
      ))}
    </select>

    <input
      type="number"
      name="quantity"
      placeholder="Quantity"
      value={stockForm.quantity}
      onChange={handleStockChange}
      required
    />

    <button type="submit">Add Stock</button>
  </form>
</section>
  {message && <p>{message}</p>}

  <form className="product-form" onSubmit={addProduct}>
    <input
      name="name"
      placeholder="Product Name"
      value={productForm.name}
      onChange={handleProductChange}
      required
    />

    <input
      name="sku"
      placeholder="SKU"
      value={productForm.sku}
      onChange={handleProductChange}
      required
    />

    <input
      name="category"
      placeholder="Category"
      value={productForm.category}
      onChange={handleProductChange}
    />

    <input
      name="unit"
      placeholder="Unit"
      value={productForm.unit}
      onChange={handleProductChange}
      required
    />

    <input
      name="cost_price"
      type="number"
      step="0.01"
      placeholder="Cost Price"
      value={productForm.cost_price}
      onChange={handleProductChange}
      required
    />

    <input
      name="selling_price"
      type="number"
      step="0.01"
      placeholder="Selling Price"
      value={productForm.selling_price}
      onChange={handleProductChange}
      required
    />

    <input
      name="reorder_level"
      type="number"
      step="0.01"
      placeholder="Reorder Level"
      value={productForm.reorder_level}
      onChange={handleProductChange}
      required
    />

    <input
      name="barcode"
      placeholder="Barcode (Optional)"
      value={productForm.barcode}
      onChange={handleProductChange}
    />

    <button type="submit">
  {editingProductId ? 'Update Product' : 'Add Product'}
</button>
  </form>
</section>
        {error && <p className="error">{error}</p>}

        {loading ? (
          <p>Loading dashboard...</p>
        ) : (
          <>
            <div className="stats">
              <div className="stat-card">
                <h3>Total Products</h3>
                <h1>{data.products.length}</h1>
              </div>

              <div className="stat-card">
                <h3>Warehouses</h3>
                <h1>{data.warehouses.length}</h1>
              </div>

              <div className="stat-card">
                <h3>Suppliers</h3>
                <h1>{data.suppliers.length}</h1>
              </div>

              <div className="stat-card">
                <h3>Low Stock Items</h3>
                <h1>{data.lowStock.length}</h1>
              </div>

              <div className="stat-card">
                <h3>Inventory Value</h3>
                <h1>₹{Number(data.valuation || 0).toLocaleString('en-IN')}</h1>
              </div>
            </div>
<section className="table-section">
  <h2>Products</h2>

  <table>
    <thead>
      <tr>
        <th>Name</th>
        <th>SKU</th>
        <th>Category</th>
        <th>Selling Price</th>
        <th>Action</th>
      </tr>
    </thead>

    <tbody>
      {data.products.map((product) => (
        <tr key={product.id}>
          <td>{product.name}</td>
          <td>{product.sku}</td>
          <td>{product.category}</td>
          <td>₹{product.selling_price}</td>
         <td>
  <button onClick={() => handleEditProduct(product)}>
    Edit
  </button>

  <button
    onClick={() => deleteProduct(product.id)}
    style={{
      marginLeft: '8px',
      background: '#dc2626',
      color: 'white',
      padding: '8px 12px',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer'
    }}
  >
    Delete
  </button>
</td>
        </tr>
      ))}
    </tbody>
  </table>
</section>

            <section className="table-section">
              <h2>Warehouses</h2>

              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Location</th>
                  </tr>
                </thead>

                <tbody>
                  {data.warehouses.map((warehouse) => (
                    <tr key={warehouse.id}>
                      <td>{warehouse.name}</td>
                      <td>{warehouse.location}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className="table-section">
              <h2>Suppliers</h2>
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Contact Person</th>
                    <th>Email</th>
                    <th>Phone</th>
                  </tr>
                </thead>
                <tbody>
                  {data.suppliers.map((supplier) => (
                    <tr key={supplier.id}>
                      <td>{supplier.name}</td>
                      <td>{supplier.contact_person || '-'}</td>
                      <td>{supplier.email || '-'}</td>
                      <td>{supplier.phone || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </>
        )}
        <section className="table-section">
  <h2>Low Stock Report</h2>

  <table>
    <thead>
      <tr>
        <th>Product</th>
        <th>Available Quantity</th>
        <th>Reorder Level</th>
      </tr>
    </thead>

    <tbody>
      {data.lowStock.map((stock) => (
        <tr key={stock.id}>
          <td>{stock.product_name || stock.product}</td>
          <td>{stock.quantity}</td>
          <td>{stock.reorder_level}</td>
        </tr>
      ))}
    </tbody>
  </table>
</section>
        <section className="table-section">
  <h2>Stock List</h2>

  <table>
    <thead>
      <tr>
        <th>Product</th>
        <th>Warehouse</th>
        <th>Quantity</th>
      </tr>
    </thead>

    <tbody>
      {data.stocks.map((stock) => (
        <tr key={stock.id}>
          <td>
  {data.products.find(
    (product) => product.id === stock.product
  )?.name || stock.product}
</td>

<td>
  {data.warehouses.find(
    (warehouse) => warehouse.id === stock.warehouse
  )?.name || stock.warehouse}
</td>
          <td>{stock.quantity}</td>
        </tr>
      ))}
    </tbody>
  </table>
</section>
      </main>
    </div>
  )
}

export default App