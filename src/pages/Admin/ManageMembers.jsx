import React, { useEffect, useState } from "react";
import {
  getMembers,
  deleteMember,
  updateMember,
  addMember,
} from "../../firebase/admin";
import { Modal, Button, Form } from "react-bootstrap";

const ManageMembers = () => {
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [showDelete, setShowDelete] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  const [selectedMember, setSelectedMember] = useState(null);

  const [newMember, setNewMember] = useState({
    name: "",
    email: "",
    password: "",
    feePackage: "Silver",
  });

  const itemsPerPage = 5;

  /* ================= LOAD MEMBERS ================= */
  const loadMembers = async () => {
    const snapshot = await getMembers();

    const list = snapshot.docs.map((doc) => ({
      id: doc.id,
      name: doc.data().name || "No Name",
      email: doc.data().email || "No Email",
      feePackage: doc.data().feePackage || "Silver",
      expiryDate: doc.data().expiryDate || null,
      status: doc.data().status || "active",
    }));

    setMembers(list);
  };

  useEffect(() => {
    loadMembers();
  }, []);

  /* ================= SEARCH + FILTER ================= */
  const filteredMembers = members.filter((m) => {
    return (
      m.name.toLowerCase().includes(search.toLowerCase()) &&
      (filter === "" || m.feePackage === filter)
    );
  });

  /* ================= PAGINATION ================= */
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentMembers = filteredMembers.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredMembers.length / itemsPerPage);

  /* ================= ADD MEMBER ================= */
  const handleAddMember = async () => {
    if (!newMember.name || !newMember.email || !newMember.password) {
      alert("All fields are required");
      return;
    }

    try {
      await addMember(newMember);
      setShowAdd(false);
      setNewMember({
        name: "",
        email: "",
        password: "",
        feePackage: "Silver",
      });
      loadMembers();
      alert("Member Added Successfully");
    } catch (error) {
      alert(error.message);
    }
  };

  /* ================= DELETE MEMBER ================= */
  const handleDelete = async () => {
    await deleteMember(selectedMember.id);
    setShowDelete(false);
    loadMembers();
  };

  /* ================= EDIT MEMBER ================= */
  const handleEditSave = async () => {
    await updateMember(selectedMember.id, {
      name: selectedMember.name,
      email: selectedMember.email,
      feePackage: selectedMember.feePackage,
      status: selectedMember.status,
    });

    setShowEdit(false);
    loadMembers();
  };

  /* ================= STATUS CHECK ================= */
  const getStatus = (expiryDate) => {
    if (!expiryDate) return "N/A";

    const today = new Date();
    const expiry = expiryDate?.seconds
      ? new Date(expiryDate.seconds * 1000)
      : new Date(expiryDate);

    return today > expiry ? "Expired" : "Active";
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3>Manage Members</h3>

        <Button variant="success" onClick={() => setShowAdd(true)}>
          + Add Member
        </Button>
      </div>

      {/* Search & Filter */}
      <div className="row mb-3">
        <div className="col-md-6 mb-2">
          <input
            type="text"
            className="form-control"
            placeholder="Search by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="col-md-3">
          <select
            className="form-select"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">All Packages</option>
            <option value="Silver">Silver</option>
            <option value="Gold">Gold</option>
            <option value="Platinum">Platinum</option>
          </select>
        </div>
      </div>

      {/* Members Table */}
      <div className="table-responsive shadow rounded">
        <table className="table table-bordered align-middle text-center">
          <thead className="table-dark">
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Package</th>
              <th>Expiry</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {currentMembers.map((m) => (
              <tr key={m.id}>
                <td>{m.name}</td>
                <td>{m.email}</td>
                <td>
                  <span
                    className={`badge ${
                      m.feePackage === "Gold"
                        ? "bg-warning text-dark"
                        : m.feePackage === "Platinum"
                        ? "bg-dark"
                        : "bg-secondary"
                    }`}
                  >
                    {m.feePackage}
                  </span>
                </td>

                <td>
                  {m.expiryDate
                    ? new Date(
                        m.expiryDate?.seconds
                          ? m.expiryDate.seconds * 1000
                          : m.expiryDate
                      ).toLocaleDateString()
                    : "N/A"}
                </td>

                <td>
                  <span
                    className={`badge ${
                      getStatus(m.expiryDate) === "Active"
                        ? "bg-success"
                        : "bg-danger"
                    }`}
                  >
                    {getStatus(m.expiryDate)}
                  </span>
                </td>

                <td>
                  <button
                    className="btn btn-sm btn-primary me-2"
                    onClick={() => {
                      setSelectedMember(m);
                      setShowEdit(true);
                    }}
                  >
                    Edit
                  </button>

                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => {
                      setSelectedMember(m);
                      setShowDelete(true);
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="d-flex justify-content-center mt-3">
        {[...Array(totalPages)].map((_, i) => (
          <button
            key={i}
            className={`btn btn-sm mx-1 ${
              currentPage === i + 1
                ? "btn-primary"
                : "btn-outline-primary"
            }`}
            onClick={() => setCurrentPage(i + 1)}
          >
            {i + 1}
          </button>
        ))}
      </div>

      {/* ================= ADD MODAL ================= */}
      <Modal show={showAdd} onHide={() => setShowAdd(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Add Member</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Form>
            <Form.Control
              className="mb-3"
              placeholder="Name"
              value={newMember.name}
              onChange={(e) =>
                setNewMember({ ...newMember, name: e.target.value })
              }
            />

            <Form.Control
              className="mb-3"
              placeholder="Email"
              type="email"
              value={newMember.email}
              onChange={(e) =>
                setNewMember({ ...newMember, email: e.target.value })
              }
            />

            <Form.Control
              className="mb-3"
              placeholder="Password"
              type="password"
              value={newMember.password}
              onChange={(e) =>
                setNewMember({ ...newMember, password: e.target.value })
              }
            />

            <Form.Select
              value={newMember.feePackage}
              onChange={(e) =>
                setNewMember({
                  ...newMember,
                  feePackage: e.target.value,
                })
              }
            >
              <option value="Silver">Silver</option>
              <option value="Gold">Gold</option>
              <option value="Platinum">Platinum</option>
            </Form.Select>
          </Form>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAdd(false)}>
            Cancel
          </Button>
          <Button variant="success" onClick={handleAddMember}>
            Add Member
          </Button>
        </Modal.Footer>
      </Modal>

      {/* ================= EDIT MODAL ================= */}
      <Modal show={showEdit} onHide={() => setShowEdit(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Edit Member</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Form>
            <Form.Control
              className="mb-3"
              value={selectedMember?.name || ""}
              onChange={(e) =>
                setSelectedMember({
                  ...selectedMember,
                  name: e.target.value,
                })
              }
            />

            <Form.Control
              className="mb-3"
              value={selectedMember?.email || ""}
              onChange={(e) =>
                setSelectedMember({
                  ...selectedMember,
                  email: e.target.value,
                })
              }
            />

            <Form.Select
              className="mb-3"
              value={selectedMember?.feePackage || "Silver"}
              onChange={(e) =>
                setSelectedMember({
                  ...selectedMember,
                  feePackage: e.target.value,
                })
              }
            >
              <option value="Silver">Silver</option>
              <option value="Gold">Gold</option>
              <option value="Platinum">Platinum</option>
            </Form.Select>

            <Form.Select
              value={selectedMember?.status || "active"}
              onChange={(e) =>
                setSelectedMember({
                  ...selectedMember,
                  status: e.target.value,
                })
              }
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Form.Select>
          </Form>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEdit(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleEditSave}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>

      {/* ================= DELETE MODAL ================= */}
      <Modal show={showDelete} onHide={() => setShowDelete(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          Are you sure you want to delete{" "}
          <strong>{selectedMember?.name}</strong>?
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDelete(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ManageMembers;