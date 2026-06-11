import React, { useState } from "react";
import "../styles/OutletSetup.css";
import { useAuth } from "./authcontext";
import OutletList from "./OutletList";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
/* ================= YES / NO SELECT ================= */
const YesNoSelect = ({ label, name, value, onChange }) => (
  <div className="field">
    <label>{label}</label>
    <select name={name} value={value} onChange={onChange}>
      <option value="">Select</option>
      <option value="true">Yes</option>
      <option value="false">No</option>
    </select>
  </div>
);

export default function OutletSetup() {
  const { auth } = useAuth();
  const [companyLogo, setCompanyLogo] = useState(null);
const [editId, setEditId] = useState(null);

const initialState = {
  outletName: "",
  shortName: "",
  outletNature: "",
  mobileNo: "",
  divCode: "",

  kot: false,
  splitBill: false,
  orderBooking: false,
  labelPrinting: false,
  barCodeApp: false,

  companyName: "",
  gstin: "",

  kotPrintType: "",
  printingType: "",
  printingPathType: "",
  noOfKot: 0,
  currentTokenNo: 0,

  partyName: false,
  customerInfo: false,
  cover: false,
  printOnSave: false,
  mobilePrint: false,
  memberInfo: false,
  freeItemApp: false,
  autoSettlement: false,
  autoResetToken: false,

  compTitle: "",
  outletTitle: "",
  noOfBills: 0,
  discountPrint: false,
  printTokenNumber: false,   // ✅ added
  printTokenBefore: false,
  printTokenAfter: false,
  groupDiscount: false,

  header1: "",
  header2: "",
  header3: "",
  header4: "",

  slogan1: "",
  slogan2: "",
  tokenHeader: "",

  firstCopyRemark: "",
  secondCopyRemark: "",

  name: "",        // ✅ added
  discount: "",    // ✅ added

  heightWidth: 0,
  column: 0,
  fontSize: 0,
  borderSpacing: 0
};



  const [formData, setFormData] = useState(initialState);

  /* ================= CHANGE ================= */
  const numberFields = [
  "noOfKot",
  "currentTokenNo",
  "noOfBills",
  "heightWidth",
  "column",
  "fontSize",
  "borderSpacing"
];

const handleChange = (e) => {
  let { name, value } = e.target;

  if (value === "true") value = true;
  if (value === "false") value = false;
  if (numberFields.includes(name)) value = Number(value);

  setFormData(prev => ({ ...prev, [name]: value }));
};

  /* ================= SUBMIT ================= */
 const handleSubmit = async () => {
  const fd = new FormData();
  Object.entries(formData).forEach(([k, v]) => fd.append(k, v));
  if (companyLogo) fd.append("companyLogo", companyLogo);

  const url = editId
    ? `${API_URL}/outlet/update/${editId}`
    : `${API_URL}/outlet/create`;

  const method = editId ? "PUT" : "POST";

  await fetch(url, {
    method,
    headers: {
      Authorization: auth.token
    },
    body: fd
  });

  toast.success(editId ? "Outlet Updated Successfully" : "Outlet Created Successfully");

  setFormData(initialState);
  setCompanyLogo(null);
  setEditId(null);
};

const handleEdit = (outlet) => {
  setFormData({
    ...initialState,
    ...outlet
  });
  setEditId(outlet._id); // ✅ id store
};


  return (
    <div className="outlet-wrapper">

      {/* ================= OUTLET DETAILS ================= */}
      <section className="box">
        <h3>OUTLET DETAILS</h3>

        <div className="grid">
          <input name="outletName" value={formData.outletName} placeholder="Outlet Name" onChange={handleChange} />
          <input name="shortName" value={formData.shortName} placeholder="Short Name" onChange={handleChange} />
           <select
    name="outletNature"
    value={formData.outletNature}
    onChange={handleChange}
  >
    <option value="">Select</option>
    <option value="Outlet">Outlet</option>
    <option value="Room Service">Room Service</option>
    <option value="Production">Production</option>
  </select>
          <input name="mobileNo" value={formData.mobileNo} placeholder="Mobile No" onChange={handleChange} />

          <YesNoSelect label="KOT" name="kot" value={formData.kot} onChange={handleChange} />
          <YesNoSelect label="Split Bill" name="splitBill" value={formData.splitBill} onChange={handleChange} />
          <YesNoSelect label="Order Booking" name="orderBooking" value={formData.orderBooking} onChange={handleChange} />
          <YesNoSelect label="Label Printing" name="labelPrinting" value={formData.labelPrinting} onChange={handleChange} />
          <YesNoSelect label="Bar Code App" name="barCodeApp" value={formData.barCodeApp} onChange={handleChange} />

          <input name="divCode" value={formData.divCode} placeholder="Div Code" onChange={handleChange} />
        </div>

        <div className="company-box">
          <p className="note">Only fill when outlet is different from hotel</p>
          <div className="grid">
            <input name="companyName" value={formData.companyName} placeholder="Company Name" onChange={handleChange} />
            <input name="gstin" value={formData.gstin} placeholder="GSTIN" onChange={handleChange} />
            <input type="file" onChange={(e) => setCompanyLogo(e.target.files[0])} />
          </div>
        </div>
      </section>

      {/* ================= KOT PRINT ================= */}
      <section className="box">
        <h3>KOT PRINTING INFORMATION</h3>
        <div className="grid">
          <input name="kotPrintType" value={formData.kotPrintType} placeholder="KOT Print Type" onChange={handleChange} />
          <input name="printingType" value={formData.printingType} placeholder="Printing Type" onChange={handleChange} />
          <input name="printingPathType" value={formData.printingPathType} placeholder="Printing Path Type" onChange={handleChange} />
          <input name="noOfKot" value={formData.noOfKot} placeholder="No of KOT" onChange={handleChange} />
          <input name="currentTokenNo" value={formData.currentTokenNo} placeholder="Current Token No" onChange={handleChange} />
        </div>
      </section>

      {/* ================= SALE BILL SETUP ================= */}
      <section className="box">
        <h3>SALE BILL SETUP</h3>
        <div className="grid">
          {[
            ["partyName","Party Name"],
            ["customerInfo","Customer Info"],
            ["cover","Cover"],
            ["printOnSave","Print On Save"],
            ["mobilePrint","Mobile Print"],
            ["memberInfo","Member Info"],
            ["freeItemApp","Free Item App"],
            ["autoSettlement","Auto Settlement"],
            ["autoResetToken","Auto Reset Token"]
          ].map(([k,l]) => (
            <YesNoSelect key={k} label={l} name={k} value={formData[k]} onChange={handleChange} />
          ))}
        </div>
      </section>

      {/* ================= PRINTING ================= */}
{/* ================= SALE BILL PRINTING INFORMATION ================= */}
<section className="box">
  <h3>SALE BILL PRINTING INFORMATION</h3>

  <div className="grid">
    <input
      name="compTitle"
      value={formData.compTitle}
      placeholder="Company Title"
      onChange={handleChange}
    />
    <input
      name="outletTitle"
      value={formData.outletTitle}
      placeholder="Outlet Title"
      onChange={handleChange}
    />
    <input
      name="noOfBills"
      value={formData.noOfBills}
      placeholder="No of Bills"
      onChange={handleChange}
    />

    <YesNoSelect label="Discount Print" name="discountPrint" value={formData.discountPrint} onChange={handleChange} />
    <YesNoSelect label="Print Token Before" name="printTokenBefore" value={formData.printTokenBefore} onChange={handleChange} />
    <YesNoSelect label="Print Token After" name="printTokenAfter" value={formData.printTokenAfter} onChange={handleChange} />
    <YesNoSelect label="Group Discount" name="groupDiscount" value={formData.groupDiscount} onChange={handleChange} />
  </div>

  {/* -------- BILL HEADERS -------- */}
  <h4 className="sub-title">Bill Headers</h4>
  <div className="grid">
    <input name="header1" value={formData.header1} placeholder="Header 1" onChange={handleChange} />
    <input name="header2" value={formData.header2} placeholder="Header 2" onChange={handleChange} />
    <input name="header3" value={formData.header3} placeholder="Header 3" onChange={handleChange} />
    <input name="header4" value={formData.header4} placeholder="Header 4" onChange={handleChange} />
  </div>

  {/* -------- SLOGANS -------- */}
  <h4 className="sub-title">Slogans</h4>
  <div className="grid">
    <input name="slogan1" value={formData.slogan1} placeholder="Slogan 1" onChange={handleChange} />
    <input name="slogan2" value={formData.slogan2} placeholder="Slogan 2" onChange={handleChange} />
    <input name="tokenHeader" value={formData.tokenHeader} placeholder="Token Header" onChange={handleChange} />
  </div>
  <YesNoSelect
  label="Print Token Number"
  name="printTokenNumber"
  value={formData.printTokenNumber}
  onChange={handleChange}
/>

</section>
{/* ================= ORDER BOOKING PRINTING INFORMATION ================= */}
<section className="box">
  <h3>ORDER BOOKING PRINTING INFORMATION</h3>

  <div className="grid">
    <input
      name="firstCopyRemark"
      value={formData.firstCopyRemark}
      placeholder="1st Copy Remark"
      onChange={handleChange}
    />
    <input
      name="secondCopyRemark"
      value={formData.secondCopyRemark}
      placeholder="2nd Copy Remark"
      onChange={handleChange}
    />
  </div>
</section>
<section className="box">
  <h3>Scheme Details</h3>
  <div className="grid">
<input
  name="name"
  value={formData.name}
  placeholder="Display Name"
  onChange={handleChange}
/>

<input
  name="discount"
  value={formData.discount}
  placeholder="Discount Text"
  onChange={handleChange}
/>
</div>
</section>
      {/* ================= DISPLAY ================= */}
      <section className="box">
        <h3>OUTLET DISPLAY SIZE</h3>
        <div className="grid">
          <input name="heightWidth" value={formData.heightWidth} placeholder="Height & Width" onChange={handleChange} />
          <input name="column" value={formData.column} placeholder="Column" onChange={handleChange} />
          <input name="fontSize" value={formData.fontSize} placeholder="Font Size" onChange={handleChange} />
          <input name="borderSpacing" value={formData.borderSpacing} placeholder="Border Spacing" onChange={handleChange} />
        </div>
      </section>

   <button className="submit-btn" onClick={handleSubmit}>
  {editId ? "UPDATE OUTLET" : "SAVE OUTLET"}
</button>

      <OutletList onEdit={handleEdit} />

    </div>
  );
}
