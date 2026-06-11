import React, { useEffect, useState } from "react";
import { useAuth } from "./authcontext";
import "../styles/OutletParameter.css";
import toast from "react-hot-toast";
export default function OutletParameter() {

const { auth } = useAuth();

const [form,setForm] = useState({

cashPaymentType:"",
roundOfType:"",
saleBillFontSize:"",
reprintOnSaleBill:"Yes",
postPosDiscSeparately:"Yes",
taxSummaryOnSaleBill:"Yes"

});

const [editId,setEditId] = useState(null);


// ---------------- HANDLE INPUT ----------------

const handleChange = (e)=>{

setForm({

...form,
[e.target.name]:e.target.value

});

};


// ---------------- FETCH DATA ----------------

const fetchParameter = async()=>{

try{

const res = await fetch("http://localhost:4000/outlet-parameter",{

headers:{
Authorization:auth.token
}

});

const data = await res.json();

if(data.data){

setForm(data.data);
setEditId(data.data._id);

}

}catch(err){

console.log(err);

}

};


useEffect(()=>{

if(auth.isAuthenticated){

fetchParameter();

}

},[auth.isAuthenticated]);




// ---------------- SUBMIT ----------------

const handleSubmit = async()=>{

const url = editId
? `http://localhost:4000/outlet-parameter/${editId}`
: "http://localhost:4000/outlet-parameter";

const method = editId ? "PUT" : "POST";

try{

const res = await fetch(url,{

method,

headers:{
"Content-Type":"application/json",
Authorization:auth.token
},

body:JSON.stringify(form)

});

if(res.ok){

toast.success("Saved Successfully");
fetchParameter();

}

}catch(err){

console.log(err);

}

};



return(

<div className="outlet-parameter-wrapper">

<div className="outlet-grid">

{/* LEFT SIDE */}

<div className="field">

<label>Cash Payment Type</label>

<input
name="cashPaymentType"
value={form.cashPaymentType}
onChange={handleChange}
/>

</div>



<div className="field">

<label>Reprint On Sale Bill</label>

<select
name="reprintOnSaleBill"
value={form.reprintOnSaleBill}
onChange={handleChange}
>

<option>Yes</option>
<option>No</option>

</select>

</div>



<div className="field">

<label>Round Of Type</label>

<input
name="roundOfType"
value={form.roundOfType}
onChange={handleChange}
/>

</div>



<div className="field">

<label>Post POS Disc Separately</label>

<select
name="postPosDiscSeparately"
value={form.postPosDiscSeparately}
onChange={handleChange}
>

<option>Yes</option>
<option>No</option>

</select>

</div>



<div className="field">

<label>Sale Bill Font Size</label>

<input
name="saleBillFontSize"
value={form.saleBillFontSize}
onChange={handleChange}
/>

</div>



<div className="field">

<label>Tax Summary On Sale Bill</label>

<select
name="taxSummaryOnSaleBill"
value={form.taxSummaryOnSaleBill}
onChange={handleChange}
>

<option>Yes</option>
<option>No</option>

</select>

</div>

</div>


<div className="submit-area">

<button className="submit-btn" onClick={handleSubmit}>

Submit

</button>

</div>

</div>

);

}