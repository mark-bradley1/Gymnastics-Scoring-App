package org.example.gymnasticsscore.exception;

// Thrown when a request is well-formed but breaks an app rule, for example
// scoring a gymnast who is not entered in that meet.
public class BusinessRuleException extends RuntimeException {

    public BusinessRuleException(String message) {
        super(message);
    }
}
