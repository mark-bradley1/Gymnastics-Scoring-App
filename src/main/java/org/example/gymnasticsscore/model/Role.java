package org.example.gymnasticsscore.model;

// ADMIN: full access.
// PARENT: manage their gymnasts, add/remove gymnasts from meets, enter scores.
// SUPPORTER: family members and others who only add, change, and delete scores.
public enum Role {
    ADMIN,
    PARENT,
    SUPPORTER
}
