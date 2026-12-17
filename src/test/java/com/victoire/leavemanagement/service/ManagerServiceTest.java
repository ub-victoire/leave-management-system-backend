package com.victoire.leavemanagement.service;

import com.victoire.leavemanagement.model.Manager;
import com.victoire.leavemanagement.model.Team;
import com.victoire.leavemanagement.repository.LeaveTypeRepository;
import com.victoire.leavemanagement.repository.ManagerRepository;
import com.victoire.leavemanagement.repository.TeamRepository;
import org.junit.jupiter.api.Test;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ManagerServiceTest {

    @Test
    void updateManagerPreservesTheExistingTeam() {
        ManagerRepository managerRepository = mock(ManagerRepository.class);
        LeaveTypeRepository leaveTypeRepository = mock(LeaveTypeRepository.class);
        TeamRepository teamRepository = mock(TeamRepository.class);
        ManagerService managerService = new ManagerService(
                managerRepository,
                leaveTypeRepository,
                teamRepository);

        UUID managerId = UUID.randomUUID();
        Team assignedTeam = new Team();
        Manager existingManager = new Manager();
        existingManager.setTeam(assignedTeam);
        Manager changes = new Manager();
        changes.setFirstName("Updated");

        when(managerRepository.findById(managerId)).thenReturn(Optional.of(existingManager));

        Optional<Manager> updated = managerService.updateManager(managerId, changes);

        assertTrue(updated.isPresent());
        assertSame(assignedTeam, updated.get().getTeam());
        verify(managerRepository).save(existingManager);
    }
}
