"use client";
import React from "react";

export default function EFFooter(){
  return (
    <footer className="ef-footer">
      <div className="ef-footer-left">
        <span className="ef-footer-brand">E-Factory</span>
        <span className="ef-muted">v0.1 (prototype)</span>
      </div>
      <div className="ef-footer-mid ef-muted">
        Status: stable  Prototype mode  Policies later
      </div>
      <div className="ef-footer-right">
        <a className="ef-footlink" href="#" onClick={(e)=>e.preventDefault()}>Plan</a>
        <a className="ef-footlink" href="#" onClick={(e)=>e.preventDefault()}>Support</a>
        <a className="ef-footlink" href="#" onClick={(e)=>e.preventDefault()}>Privacy</a>
      </div>
    </footer>
  );
}