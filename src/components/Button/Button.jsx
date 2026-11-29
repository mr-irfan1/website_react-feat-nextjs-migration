import React from "react";
import "./Button.css";

const Button = (props) => {
  if (props.link) {
    return (
      <a href={props.link} className="hvr-sweep-to-right">
        {props.label}
      </a>
    );
  }

  return (
    <span className="hvr-sweep-to-right inline-block cursor-pointer">
      {props.label}
    </span>
  );
};

export default Button;
