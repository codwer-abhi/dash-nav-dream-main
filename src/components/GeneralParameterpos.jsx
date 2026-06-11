import React, { useEffect, useState } from "react";
import { useAuth } from "./authcontext";
import "../styles/GeneralParameter.css";
import toast from "react-hot-toast";
export default function GeneralParameterpos() {

const { auth } = useAuth();

const [form,setForm] = useState({

pendingKotNightAudit:"Yes",
unsettledBillNightAudit:"Yes",
extraDiscountAllow:"No",
maintainPosBillEditLog:"Yes",
modifyEntryBackDate:"Yes"

});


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

const res = await fetch("http://localhost:4000/general-parameter-pos",{

headers:{
Authorization:auth.token
}

});

const data = await res.json();

if(data.data){

setForm(data.data);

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

try{

const res = await fetch("http://localhost:4000/general-parameter-pos",{

method:"POST",

headers:{
"Content-Type":"application/json",
Authorization:auth.token
},

body:JSON.stringify(form)

});

if(res.ok){

toast.success("Saved Successfully");

}

}catch(err){

console.log(err);

}

};



return(

<div className="parameter-form-wrapper">


<div className="parameter-grid">


{/* LEFT SIDE */}

<div className="field">

<label>Message For Pending KOTs At Night Audit</label>

<select
name="pendingKotNightAudit"
value={form.pendingKotNightAudit}
onChange={handleChange}
>

<option>Yes</option>
<option>No</option>

</select>

</div>



<div className="field">

<label>Maintain Pos Bill Edit Log</label>

<select
name="maintainPosBillEditLog"
value={form.maintainPosBillEditLog}
onChange={handleChange}
>

<option>Yes</option>
<option>No</option>

</select>

</div>



<div className="field">

<label>Message For Unsettled Bill At Night Audit</label>

<select
name="unsettledBillNightAudit"
value={form.unsettledBillNightAudit}
onChange={handleChange}
>

<option>Yes</option>
<option>No</option>

</select>

</div>



<div className="field">

<label>Modify Entry Back Date</label>

<select
name="modifyEntryBackDate"
value={form.modifyEntryBackDate}
onChange={handleChange}
>

<option>Yes</option>
<option>No</option>

</select>

</div>



<div className="field">

<label>Extra Discount Allow</label>

<select
name="extraDiscountAllow"
value={form.extraDiscountAllow}
onChange={handleChange}
>

<option>Yes</option>
<option>No</option>

</select>

</div>


</div>



<div className="submit-area">

<button onClick={handleSubmit} className="submit-btn">

Submit

</button>

</div>


</div>

);

}