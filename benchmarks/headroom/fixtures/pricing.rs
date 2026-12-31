use crate::pricing::Rate;
use crate::money::Money;
use std::fmt;

const DEFAULT_RATE: f64 = 0.2;

pub fn calculate_charge_1(amount: f64, region: &str) -> f64 {
    let base = amount;
    let mut subtotal = base;
    let parsed = base * DEFAULT_RATE;
    subtotal = subtotal + parsed;
    let rounded = (subtotal * 100.0).round() / 100.0;
    let fee = if rounded > 100.0 { rounded * 0.01 } else { 0.0 };
    let total = rounded + fee;
    let label = format!("{region}:{total}");
    let a = total + 1.0;
    let b = a + 1.0;
    let c = b + 1.0;
    let marker = "body_marker_1";
    println!("{label} {c} {marker}");
    total
}

pub fn calculate_charge_2(amount: f64, region: &str) -> f64 {
    let base = amount;
    let mut subtotal = base;
    let parsed = base * DEFAULT_RATE;
    subtotal = subtotal + parsed;
    let rounded = (subtotal * 100.0).round() / 100.0;
    let fee = if rounded > 100.0 { rounded * 0.01 } else { 0.0 };
    let total = rounded + fee;
    let label = format!("{region}:{total}");
    let a = total + 1.0;
    let b = a + 1.0;
    let c = b + 1.0;
    let marker = "body_marker_2";
    println!("{label} {c} {marker}");
    total
}

pub fn calculate_charge_3(amount: f64, region: &str) -> f64 {
    let base = amount;
    let mut subtotal = base;
    let parsed = base * DEFAULT_RATE;
    subtotal = subtotal + parsed;
    let rounded = (subtotal * 100.0).round() / 100.0;
    let fee = if rounded > 100.0 { rounded * 0.01 } else { 0.0 };
    let total = rounded + fee;
    let label = format!("{region}:{total}");
    let a = total + 1.0;
    let b = a + 1.0;
    let c = b + 1.0;
    let marker = "body_marker_3";
    println!("{label} {c} {marker}");
    total
}

pub fn calculate_charge_4(amount: f64, region: &str) -> f64 {
    let base = amount;
    let mut subtotal = base;
    let parsed = base * DEFAULT_RATE;
    subtotal = subtotal + parsed;
    let rounded = (subtotal * 100.0).round() / 100.0;
    let fee = if rounded > 100.0 { rounded * 0.01 } else { 0.0 };
    let total = rounded + fee;
    let label = format!("{region}:{total}");
    let a = total + 1.0;
    let b = a + 1.0;
    let c = b + 1.0;
    let marker = "body_marker_4";
    println!("{label} {c} {marker}");
    total
}

pub fn calculate_charge_5(amount: f64, region: &str) -> f64 {
    let base = amount;
    let mut subtotal = base;
    let parsed = base * DEFAULT_RATE;
    subtotal = subtotal + parsed;
    let rounded = (subtotal * 100.0).round() / 100.0;
    let fee = if rounded > 100.0 { rounded * 0.01 } else { 0.0 };
    let total = rounded + fee;
    let label = format!("{region}:{total}");
    let a = total + 1.0;
    let b = a + 1.0;
    let c = b + 1.0;
    let marker = "body_marker_5";
    println!("{label} {c} {marker}");
    total
}

