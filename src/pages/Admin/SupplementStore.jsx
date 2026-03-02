import React, { useEffect, useState } from "react";
import {
  addSupplement,
  getSupplements,
  deleteSupplement,
  updateSupplement,
} from "../../firebase/supplements";

const SupplementStore = () => {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");

  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  /* ================= LOAD ================= */
  const loadSupplements = async () => {
    const data = await getSupplements();
    const list = data?.docs
      ? data.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
      : data || [];
    setItems(list);
  };

  useEffect(() => {
    loadSupplements();
  }, []);

  /* ================= SUBMIT ================= */
  const handleSubmit = async () => {
    if (!name || !price || !stock) {
      alert("Please fill required fields");
      return;
    }

    const payload = {
      name,
      brand: brand || "",
      price: Number(price),
      stock: Number(stock),
      image: image || "",
      description: description || "",
      updatedAt: new Date(),
    };

    if (!editingId) {
      payload.createdAt = new Date();
    }

    if (editingId) {
      await updateSupplement(editingId, payload);
    } else {
      await addSupplement(payload);
    }

    resetForm();
    loadSupplements();
    setShowModal(false); // close modal
  };

  /* ================= RESET ================= */
  const resetForm = () => {
    setName("");
    setBrand("");
    setPrice("");
    setStock("");
    setImage("");
    setDescription("");
    setEditingId(null);
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure?")) {
      await deleteSupplement(id);
      loadSupplements();
    }
  };

  /* ================= EDIT ================= */
  const handleEdit = (item) => {
    setName(item.name || "");
    setBrand(item.brand || "");
    setPrice(item.price || "");
    setStock(item.stock || "");
    setImage(item.image || "");
    setDescription(item.description || "");
    setEditingId(item.id);
    setShowModal(true); // open modal
  };

  const filteredItems = items.filter((item) =>
    item.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between mb-3">
        <h2 className="fw-bold">🛒 Admin Supplement Store</h2>

        <button
          className="btn btn-primary"
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
        >
          + Add Supplement
        </button>
      </div>

      {/* SEARCH */}
      <input
        className="form-control mb-3"
        placeholder="Search supplement..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* TABLE */}
      <table className="table table-bordered">
        <thead className="table-dark">
          <tr>
            <th>Image</th>
            <th>Name</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {filteredItems.map((item) => (
            <tr key={item.id}>
              <td>
                {item.image ? (
                  <img
                    src={item.image}
                    width="50"
                    height="50"
                    style={{ objectFit: "cover" }}
                    alt="supplement"
                  />
                ) : (
                  "No Image"
                )}
              </td>
              <td>{item.name}</td>
              <td>₹{item.price}</td>
              <td>{item.stock}</td>
              <td>
                <button
                  className="btn btn-warning btn-sm me-2"
                  onClick={() => handleEdit(item)}
                >
                  ✏ Edit
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(item.id)}
                >
                  🗑 Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ================= MODAL ================= */}
      {showModal && (
        <div className="modal fade show d-block" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {editingId ? "Update Supplement" : "Add Supplement"}
                </h5>
                <button
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>

              <div className="modal-body">
                <input
                  className="form-control mb-2"
                  placeholder="Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />

                <input
                  className="form-control mb-2"
                  placeholder="Brand"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                />

                <input
                  type="number"
                  className="form-control mb-2"
                  placeholder="Price"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />

                <input
                  type="number"
                  className="form-control mb-2"
                  placeholder="Stock"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                />

                <input
                  className="form-control mb-2"
                  placeholder="Image URL"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                />

                <textarea
                  className="form-control"
                  placeholder="Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Close
                </button>

                <button className="btn btn-primary" onClick={handleSubmit}>
                  {editingId ? "Update" : "Add"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupplementStore;