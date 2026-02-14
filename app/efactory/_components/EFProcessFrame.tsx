"use client";
import React from "react";

export default function EFProcessFrame({
  from="Admin", to="Registry", output="Stable IDs & traceability",
  note="Define & close this step to prevent downstream ambiguity and rework."
}:{
  from?: string; to?: string; output?: string; note?: string;
}){
  return (
    <div className="ef-card ef-pad">
      <b>Process Frame</b>
      <div className="ef-grid3" style={{marginTop:12}}>
        <div className="ef-card2 ef-pad">
          <div className="ef-miniNote">FROM</div>
          <div style={{fontWeight:900}}>{from}</div>
        </div>
        <div className="ef-card2 ef-pad">
          <div className="ef-miniNote">TO</div>
          <div style={{fontWeight:900}}>{to}</div>
        </div>
        <div className="ef-card2 ef-pad">
          <div className="ef-miniNote">OUTPUT</div>
          <div style={{fontWeight:900}}>{output}</div>
        </div>
      </div>
      <div className="ef-miniNote" style={{marginTop:10}}>
        {note}
      </div>
    </div>
  );
}