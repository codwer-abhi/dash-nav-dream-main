import React, { useState } from "react";
import { useAuth } from "./authcontext";
import "../styles/KOTParameter.css";
import toast from "react-hot-toast";
export default function KOTParameterpos() {

const { auth } = useAuth();

const [form,setForm] = useState({

printKOT:"Separate For All Kitchen",
printEditKOT:"All Items",
outletSelection:"Yes",
ncKotPercent:"35",
printRateKOT:"No",

printHeader1:"",
printHeader2:"",
printHeader3:"",
printHeader4:"",
systemBasedPrinting:"No"

});


// ---------------- HANDLE INPUT ----------------

const handleChange = (e)=>{

setForm({

...form,
[e.target.name]:e.target.value

});

};


// ---------------- SUBMIT ----------------

const handleSubmit = async()=>{

try{

const res = await fetch("http://localhost:4000/kot-parameter",{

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

<div className="kot-wrapper">

<div className="kot-grid">

{/* LEFT SIDE */}

<div className="field">

<label>Print KOT</label>

<input
name="printKOT"
value={form.printKOT}
onChange={handleChange}
/>

</div>


<div className="field">

<label>Print KOT Header 1</label>

<input
name="printHeader1"
value={form.printHeader1}
onChange={handleChange}
/>

</div>



<div className="field">

<label>Print Edit KOT</label>

<input
name="printEditKOT"
value={form.printEditKOT}
onChange={handleChange}
/>

</div>


<div className="field">

<label>Print KOT Header 2</label>

<input
name="printHeader2"
value={form.printHeader2}
onChange={handleChange}
/>

</div>



<div className="field">

<label>Outlet Selection</label>

<input
name="outletSelection"
value={form.outletSelection}
onChange={handleChange}
/>

</div>


<div className="field">

<label>Print KOT Header 3</label>

<input
name="printHeader3"
value={form.printHeader3}
onChange={handleChange}
/>

</div>



<div className="field">

<label>NC KOT %</label>

<input
name="ncKotPercent"
value={form.ncKotPercent}
onChange={handleChange}
/>

</div>


<div className="field">

<label>Print KOT Header 4</label>

<input
name="printHeader4"
value={form.printHeader4}
onChange={handleChange}
/>

</div>



<div className="field">

<label>Print Rate KOT</label>

<input
name="printRateKOT"
value={form.printRateKOT}
onChange={handleChange}
/>

</div>


<div className="field">

<label>System Based Printing</label>

<input
name="systemBasedPrinting"
value={form.systemBasedPrinting}
onChange={handleChange}
/>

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