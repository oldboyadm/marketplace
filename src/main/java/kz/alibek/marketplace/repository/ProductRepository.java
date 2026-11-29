package kz.alibek.marketplace.repository;

import kz.alibek.marketplace.model.Product;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;


import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
     List<Product> findBySubcategoryId(Long id, Pageable pageable);
     List<Product> findBySubcategoryCategoryId(Long id,Pageable pageable);
}
