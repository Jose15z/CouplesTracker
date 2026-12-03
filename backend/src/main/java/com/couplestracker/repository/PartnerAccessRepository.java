package com.couplestracker.repository;

import com.couplestracker.domain.model.AccessScope;
import com.couplestracker.domain.model.AccessStatus;
import com.couplestracker.domain.model.PartnerAccess;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PartnerAccessRepository extends JpaRepository<PartnerAccess, UUID> {

    Optional<PartnerAccess> findByPartnerIdAndGrantedToUserIdAndScope(
            UUID partnerId, UUID grantedToUserId, AccessScope scope);

    boolean existsByPartnerIdAndGrantedToUserIdAndScopeAndStatus(
            UUID partnerId, UUID grantedToUserId, AccessScope scope, AccessStatus status);

    List<PartnerAccess> findByPartnerIdAndGrantedByUserId(UUID partnerId, UUID grantedByUserId);

    /** Unlinking a partner record revokes everything either side granted. */
    @Modifying
    @Query("delete from PartnerAccess a where a.partnerId = :partnerId")
    void deleteByPartnerId(@Param("partnerId") UUID partnerId);
}
