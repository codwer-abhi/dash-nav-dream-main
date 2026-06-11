import React, { useEffect, useState } from "react";
import { useAuth } from "./authcontext";
import "../styles/RewardPointsMaster.css";
import toast from "react-hot-toast";
export default function RewardPointsMaster() {

const { auth } = useAuth();

const [form,setForm] = useState({

schemeName:"",
category:"",
pointsOnAmount:0,
points:0,
perPointValue:0,
lowerLimit:0,
comparison:">",
upperLimit:0

});

const [list,setList] = useState([]);
const [loading,setLoading] = useState(true);
const [editId,setEditId] = useState(null);


// ---------------- HANDLE INPUT ----------------

const handleChange = (e)=>{

setForm({

...form,
[e.target.name]:e.target.value

});

};


// ---------------- FETCH LIST ----------------

const fetchRewards = async()=>{

try{

const res = await fetch("http://localhost:4000/reward-point",{

headers:{
Authorization:auth.token
}

});

const data = await res.json();

setList(data.data || []);
setLoading(false);

}catch(err){

console.log(err);
setLoading(false);

}

};


useEffect(()=>{

if(auth.isAuthenticated){

fetchRewards();

}

},[auth.isAuthenticated]);



// ---------------- SUBMIT ----------------

const handleSubmit = async()=>{

const url = editId
? `http://localhost:4000/reward-point/${editId}`
: "http://localhost:4000/reward-point";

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

toast.success(editId ? "Updated Successfully" : "Saved Successfully");

setForm({

schemeName:"",
category:"",
pointsOnAmount:0,
points:0,
perPointValue:0,
lowerLimit:0,
comparison:">",
upperLimit:0

});

setEditId(null);

fetchRewards();

}

}catch(err){

console.log(err);

}

};



// ---------------- EDIT ----------------

const handleEdit = (row)=>{

setEditId(row._id);

setForm({

schemeName:row.schemeName,
category:row.category,
pointsOnAmount:row.pointsOnAmount,
points:row.points,
perPointValue:row.perPointValue,
lowerLimit:row.lowerLimit,
comparison:row.comparison,
upperLimit:row.upperLimit

});

window.scrollTo({top:0,behavior:"smooth"});

};



// ---------------- DELETE ----------------

const handleDelete = async(id)=>{

if(!window.confirm("Delete reward point?")) return;

try{

const res = await fetch(`http://localhost:4000/reward-point/${id}`,{

method:"DELETE",

headers:{
Authorization:auth.token
}

});

if(res.ok){

fetchRewards();

}

}catch(err){

console.log(err);

}

};



return(

<div className="reward-wrapper">

<h2>Reward Points Master</h2>

{/* SCHEME NAME */}

<div className="scheme-row">

<div className="field">

<label>Reward Points Scheme Name</label>

<input
name="schemeName"
value={form.schemeName}
onChange={handleChange}
placeholder="Enter Scheme Name"
/>

</div>

<button className="submit-btn" onClick={handleSubmit}>

{editId ? "Update" : "Submit +"}

</button>

</div>



{/* REWARD SLAB */}

<div className="slab-grid">

<input placeholder="Enter Category" name="category" value={form.category} onChange={handleChange} />

<input type="number" name="pointsOnAmount" value={form.pointsOnAmount} onChange={handleChange} />

<input type="number" name="points" value={form.points} onChange={handleChange} />

<input type="number" name="perPointValue" value={form.perPointValue} onChange={handleChange} />

<input type="number" name="lowerLimit" value={form.lowerLimit} onChange={handleChange} />

<select name="comparison" value={form.comparison} onChange={handleChange}>

<option value=">">{">"}</option>
<option value="<">{"<"}</option>
<option value="=">{"="}</option>

</select>

<input type="number" name="upperLimit" value={form.upperLimit} onChange={handleChange} />

</div>



{/* TABLE */}

<div className="reward-table">

<table>

<thead>

<tr>

<th>Sn.</th>
<th>Scheme Name</th>
<th>Category</th>
<th>Points On Amount</th>
<th>Points</th>
<th>Per Point Value</th>
<th>Lower Limit</th>
<th>Comparison</th>
<th>Upper Limit</th>
<th>Action</th>

</tr>

</thead>

<tbody>

{loading ? (

<tr>

<td colSpan="10" align="center">Loading...</td>

</tr>

) : list.length === 0 ? (

<tr>

<td colSpan="10" align="center">No Data Available</td>

</tr>

) : (

list.map((row,i)=>(

<tr key={row._id}>

<td>{i+1}</td>
<td>{row.schemeName}</td>
<td>{row.category}</td>
<td>{row.pointsOnAmount}</td>
<td>{row.points}</td>
<td>{row.perPointValue}</td>
<td>{row.lowerLimit}</td>
<td>{row.comparison}</td>
<td>{row.upperLimit}</td>

<td>

<button className="edit" onClick={()=>handleEdit(row)}>Edit</button>

<button className="delete" onClick={()=>handleDelete(row._id)}>Delete</button>

</td>

</tr>

))

)}

</tbody>

</table>

</div>

</div>

);

}