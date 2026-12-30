import React from "react";
import { Link } from "react-router-dom";
import { Bug, Plus } from "lucide-react";

export function Logo() {
  return (
    <div className="logo flex items-center gap-2">
      <span>
        <Bug size={23} />
      </span>
      BugTrack
    </div>
  );
}

export function Avatar({ name }) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
  return <b className={"avatar a" + (name.charCodeAt(0) % 5)}>{initials}</b>;
}

export function Badge({ value }) {
  return (
    <span className={"badge " + value.replaceAll(" ", "")}>
      <i />
      {value}
    </span>
  );
}

export function PageTitle({ title, children }) {
  return (
    <div className="title">
      <h1>{title}</h1>
      {children}
    </div>
  );
}

export function AddLink({ to, children }) {
  return (
    <Link className="primary" to={to}>
      <Plus size={18} />
      {children}
    </Link>
  );
}

export function Options({ values }) {
  return values.map((value) => (
    <option key={value} value={value}>
      {value}
    </option>
  ));
}

export function NamedOptions({ items }) {
  return items.map((item) => (
    <option key={item._id} value={item._id}>
      {item.name}
    </option>
  ));
}
