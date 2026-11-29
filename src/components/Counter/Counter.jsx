"use client";

import React from "react";
import Counter from "./useCounter";

const data = [{ Years: 2 }, { Departments: 8 }];

function CounterSection() {
  return (
    <div className="flex ">
      {data.map((item, index) => (
        <Counter
          key={index}
          value={Object.values(item)[0]}
          label={Object.keys(item)[0]}
        />
      ))}
      <Counter key="members" value="2200" label="Members" plus="+" />
      <Counter key="events" value="30" label="Events" plus="+" />
      <Counter key="core-members" value="40" label="Core Members" plus="+" />
    </div>
  );
}

export default CounterSection;