package org.example.gymnasticsscore.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class GymnastDTO {

    @NotBlank(message = "Gymnast first name is required")
    @Size(max = 50, message = "First name must be 50 characters or less")
    private String firstName;

    @NotBlank(message = "Gymnast last name is required")
    @Size(max = 50, message = "Last name must be 50 characters or less")
    private String lastName;

    @Min(value = 1, message = "Age must be at least 1")
    @Max(value = 100, message = "Age must be 100 or less")
    private int age;

    @NotBlank(message = "Level is required")
    @Pattern(regexp = "^(10|[1-9])$", message = "Level must be 1 to 10")
    private String level;

    @NotBlank(message = "Gender is required")
    @Pattern(regexp = "^(Female|Male)$", message = "Gender must be Female or Male")
    private String gender;

    @NotNull(message = "Gym ID is required")
    private Long gymId;

    // getters & setters

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public int getAge() {
        return age;
    }

    public void setAge(int age) {
        this.age = age;
    }

    public String getLevel() {
        return level;
    }

    public void setLevel(String level) {
        this.level = level;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public Long getGymId() {
        return gymId;
    }

    public void setGymId(Long gymId) {
        this.gymId = gymId;
    }
}
