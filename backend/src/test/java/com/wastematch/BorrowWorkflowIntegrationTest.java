package com.wastematch;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.wastematch.dto.MaterialRequest;
import com.wastematch.dto.RegisterRequest;
import com.wastematch.dto.RequestCreateRequest;
import com.wastematch.entity.Category;
import com.wastematch.entity.Condition;
import com.wastematch.entity.FulfillmentType;
import com.wastematch.entity.OfferType;
import com.wastematch.entity.RentalPeriod;
import com.wastematch.entity.UserType;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class BorrowWorkflowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void borrowRequestCalculatesTotalAndRestoresStockAfterConfirmedReturn() throws Exception {
        String unique = UUID.randomUUID().toString();
        String lenderToken = register("Lender", "lender-" + unique + "@example.com");
        String borrowerToken = register("Borrower", "borrower-" + unique + "@example.com");

        MaterialRequest listing = new MaterialRequest(
                "Shared project saw", Category.WOOD, "Borrow for home projects", 2, "pieces",
                Condition.GOOD, "Chennai", "Arrange a public handoff", OfferType.SET_AMOUNT,
                BigDecimal.valueOf(50), RentalPeriod.DAY, null);

        MvcResult listingResult = mockMvc.perform(post("/api/materials")
                        .header("Authorization", "Bearer " + lenderToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(listing)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.offerType").value("BORROW"))
                .andExpect(jsonPath("$.rentalPeriod").value("DAY"))
                .andReturn();
        long materialId = readBody(listingResult).get("id").asLong();

        RequestCreateRequest request = new RequestCreateRequest(
                materialId, 1, 2, FulfillmentType.MEETUP, "Main library entrance");
        MvcResult requestResult = mockMvc.perform(post("/api/requests")
                        .header("Authorization", "Bearer " + borrowerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalAmount").value(100.0))
                .andExpect(jsonPath("$.rentalDuration").value(2))
                .andReturn();
        long requestId = readBody(requestResult).get("id").asLong();

        mockMvc.perform(put("/api/requests/{id}/accept", requestId)
                        .header("Authorization", "Bearer " + lenderToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("BORROWED"))
                .andExpect(jsonPath("$.dueAt").isNotEmpty());

        mockMvc.perform(get("/api/materials/{id}", materialId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.quantity").value(1));

        mockMvc.perform(put("/api/requests/{id}/complete", requestId)
                        .header("Authorization", "Bearer " + lenderToken))
                .andExpect(status().isConflict());

        mockMvc.perform(put("/api/requests/{id}/return", requestId)
                        .header("Authorization", "Bearer " + borrowerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RETURN_REQUESTED"));

        mockMvc.perform(put("/api/requests/{id}/confirm-return", requestId)
                        .header("Authorization", "Bearer " + lenderToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RETURNED"));

        mockMvc.perform(get("/api/materials/{id}", materialId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.quantity").value(2))
                .andExpect(jsonPath("$.status").value("AVAILABLE"));
    }

    private String register(String name, String email) throws Exception {
        RegisterRequest registration = new RegisterRequest(
                name, email, "password123", UserType.INDIVIDUAL, "Chennai");
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(registration)))
                .andExpect(status().isCreated())
                .andReturn();
        return readBody(result).get("token").asText();
    }

    private JsonNode readBody(MvcResult result) throws Exception {
        return objectMapper.readTree(result.getResponse().getContentAsString());
    }
}