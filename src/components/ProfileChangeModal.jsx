import React from "react";
import "../styles/ProfileChangeModal.css";

export default function ProfileChangeModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="pcm-overlay">
      <div className="pcm-modal">
        {/* HEADER */}
        <div className="pcm-header">
          <h3>
            Profile Change For: <span>Mr. N. Ramesh</span>
          </h3>
          <div className="pcm-right">
            <span className="folio">Folio No.: 62</span>
            <button className="close-btn" onClick={onClose}>×</button>
          </div>
        </div>

        {/* BODY */}
        <div className="pcm-body">
          {/* IMAGE */}
          <div className="pcm-image">
            <div className="upload-box">
              <p>Here To Upload And Preview Image</p>
            </div>
          </div>

          {/* FORM */}
          <div className="pcm-form">
            <div className="row">
              <select>
                <option>Mr.</option>
                <option>Mrs.</option>
              </select>
              <input placeholder="Guest Name" />
              <input placeholder="Mobile" />
              <select>
                <option>Select Gender</option>
              </select>
            </div>

            <div className="row">
              <input placeholder="Email" />
              <select>
                <option>Arrival From</option>
              </select>
              <select>
                <option>Destination</option>
              </select>
            </div>

            <div className="row">
              <input placeholder="City" />
              <input placeholder="State" />
              <input placeholder="Country" />
              <input placeholder="Zip" />
            </div>

            {/* SIGNATURE */}
            <div className="signature">
              <h4>Guest Signature</h4>
              <button className="sign-btn">Update Sign</button>
            </div>

            {/* IDENTITY */}
            <div className="identity">
              <div className="upload-box small">
                <p>Upload Identity Image</p>
              </div>

              <div className="id-fields">
                <select>
                  <option>ID Type</option>
                  <option>Aadhar</option>
                  <option>Passport</option>
                </select>
                <input placeholder="ID Number" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
