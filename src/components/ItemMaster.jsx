import React, { useEffect, useState } from "react";
import "../styles/ItemMaster.css";
import { useAuth } from "./authcontext";
import { List } from "lucide-react";
import toast from "react-hot-toast";
import API_URL from "../utils/apiUrl.jsx";
export default function ItemMaster() {
  const { auth } = useAuth(); // ✅ token from context

  const [list, setList] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    itemName: "",
    barcode: "",
    hsnCode: "",
    itemImage: null
  });

  /* ================= FETCH ITEMS ================= */
  const fetchItems = async () => {
    try {
      const res = await fetch(`${API_URL}/item`, {
        headers: { Authorization: auth.token }
      });
      const data = await res.json();
      setList(data.data || []);
      setLoading(false);
    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };
console.log(list);

  useEffect(() => {
    if (auth.isAuthenticated) fetchItems();
  }, [auth.isAuthenticated]);

  /* ================= INPUT ================= */
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData({
      ...formData,
      [name]: files ? files[0] : value
    });
  };

  /* ================= SUBMIT ================= */
  const handleSubmit = async () => {
    if (!formData.itemName) return toast.error("Item name required");

    const fd = new FormData();
    fd.append("itemName", formData.itemName);
    fd.append("barcode", formData.barcode);
    fd.append("hsnCode", formData.hsnCode);
    if (formData.itemImage) fd.append("itemImage", formData.itemImage);

    const url = editId
      ? `${API_URL}/item/update/${editId}`
      : `${API_URL}/item/create`;

    const method = editId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { Authorization: auth.token },
      body: fd
    });

    if (res.ok) {
      toast.success(editId ? "Item Updated" : "Item Created");
      resetForm();
      fetchItems();
    }
  };

  /* ================= EDIT ================= */
  const startEdit = (row) => {
    setEditId(row._id);
    setFormData({
      itemName: row.itemName,
      barcode: row.barcode || "",
      hsnCode: row.hsnCode || "",
      itemImage: null
    });
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this item?")) return;

    await fetch(`${API_URL}/item/delete/${id}`, {
      method: "DELETE",
      headers: { Authorization: auth.token }
    });

    fetchItems();
  };

  const resetForm = () => {
    setEditId(null);
    setFormData({
      itemName: "",
      barcode: "",
      hsnCode: "",
      itemImage: null
    });
  };

  const filtered = list.filter((i) =>
    i.itemName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="item-wrapper">
      {/* ================= FORM ================= */}
      <div className="item-form">
        <div className="row">
          <div className="field">
            <label>Item Name</label>
            <input
              name="itemName"
              value={formData.itemName}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label>HSN Code</label>
            <input
              name="hsnCode"
              value={formData.hsnCode}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="row">
          <div className="field">
            <label>Barcode</label>
            <input
              name="barcode"
              value={formData.barcode}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label>Item Image</label>
            <input type="file" name="itemImage" onChange={handleChange} />
          </div>
        </div>

        <button className="submit-btn" onClick={handleSubmit}>
          {editId ? "Update" : "Submit"}
        </button>
      </div>

      {/* ================= TABLE ================= */}
      <div className="item-table-section">
        <div className="search">
          <label>Search:</label>
          <input value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <table className="item-table">
          <thead>
            <tr>
              <th>Sn.</th>
              <th>Name</th>
              <th>Barcode</th>
              <th>HSN Code</th>
              <th>Image</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6">Loading...</td>
              </tr>
            ) : filtered.length ? (
              filtered.map((row, i) => (
                <tr key={row._id}>
                  <td>{i + 1}</td>
                  <td>{row.itemName}</td>
                  <td>{row.barcode}</td>
                  <td>{row.hsnCode}</td>
                  <td>
                    {row.itemImage ? (
<img
  src={row.itemImage}
  alt={row.itemName}
  style={{ width: "50px", height: "50px", objectFit: "cover" }}
/>



                    ) : (
                      <span className="no-img">Not Uploaded</span>
                    )}
                  </td>
                  <td>
                    <button className="edit" onClick={() => startEdit(row)}>
                      Edit
                    </button>
                    <button
                      className="delete"
                      onClick={() => handleDelete(row._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6">No records found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
