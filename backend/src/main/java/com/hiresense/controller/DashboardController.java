package com.hiresense.controller;

import com.hiresense.dto.dashboard.CandidateDashboardResponse;
import com.hiresense.dto.dashboard.HrDashboardResponse;
import com.hiresense.security.UserPrincipal;
import com.hiresense.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/candidate/dashboard")
    public ResponseEntity<CandidateDashboardResponse> candidateDashboard(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(dashboardService.getCandidateDashboard(principal.getId()));
    }

    @GetMapping("/hr/dashboard")
    public ResponseEntity<HrDashboardResponse> hrDashboard(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(dashboardService.getHrDashboard(principal.getId()));
    }
}
