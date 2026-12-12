package kz.alibek.marketplace.conroller;


import kz.alibek.marketplace.dto.product.ProductCharacteristicRequestDto;
import kz.alibek.marketplace.dto.product.ProductRequestDto;
import kz.alibek.marketplace.dto.product.ProductResponseDto;
import kz.alibek.marketplace.model.Characteristic;
import kz.alibek.marketplace.model.Product;
import kz.alibek.marketplace.model.ProductCharacteristic;
import kz.alibek.marketplace.model.Subcategory;
import kz.alibek.marketplace.model.User;
import kz.alibek.marketplace.model.UserRole;
import kz.alibek.marketplace.repository.CharacteristicRepository;
import kz.alibek.marketplace.repository.ProductRepository;
import kz.alibek.marketplace.repository.SubcategoryRepository;
import kz.alibek.marketplace.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;



import java.util.List;

@RestController
@RequestMapping("/products")
@RequiredArgsConstructor
public class ProductController {
    private final ProductRepository productRepository;
    private final CharacteristicRepository characteristicRepository;
    private final SubcategoryRepository subcategoryRepository;

    private final UserRepository userRepository;

    @PostMapping
    public ProductResponseDto create(@RequestHeader(value = "Authorization", required = false) String apiKey,
                                     @RequestBody ProductRequestDto dto) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }
        User seller = userRepository.findByApiKey(apiKey)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        if (seller.getRole() != UserRole.SELLER) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
        if (dto.name() == null || dto.name().isBlank() || dto.description() == null
                || dto.description().isBlank() || dto.photoUrl() == null || dto.photoUrl().isBlank()
                || dto.price() == null || dto.price() <= 0 || dto.subcategoryId() == null
                || dto.characteristics() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        Subcategory subcategory = subcategoryRepository.findById(dto.subcategoryId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Подкатегория не найдена"));


        Product product = new Product();
        product.setName(dto.name());
        product.setDescription(dto.description());
        product.setSubcategory(subcategory);
        product.setPrice(dto.price());
        product.setPhotoUrl(dto.photoUrl());

        for (ProductCharacteristicRequestDto characteristicDto : dto.characteristics()) {
            ProductCharacteristic productCharacteristic = new ProductCharacteristic();
            productCharacteristic.setProduct(product);
            if (characteristicDto == null || characteristicDto.characteristicId() == null
                    || characteristicDto.value() == null || characteristicDto.value().isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
            }
            Characteristic characteristic = characteristicRepository.findById(characteristicDto.characteristicId())
                    .filter(field -> field.getSubcategory() != null
                            && subcategory.getId().equals(field.getSubcategory().getId()))
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "Характеристика не принадлежит подкатегории"));

            productCharacteristic.setCharacteristic(characteristic);
            productCharacteristic.setValue(characteristicDto.value());
            product.getProductCharacteristics().add(productCharacteristic);
        }

        productRepository.save(product);
        return ProductResponseDto.of(product);
    }

    @GetMapping
    public List<ProductResponseDto> findAll(
            @RequestParam(required = false) Long subcategoryId,
             @RequestParam(required = false) Long categoryId,
             /*@RequestParam int page,
             @RequestParam int size*/
            Pageable pageable) {
        if (categoryId != null) {
            return productRepository.findBySubcategoryCategoryId(categoryId,pageable).stream().map(ProductResponseDto::of).toList();
        }
        if (subcategoryId != null) {
            return productRepository.findBySubcategoryId(subcategoryId,pageable).stream().map(ProductResponseDto::of).toList();
        }
        return productRepository.findAll(pageable).stream().map(ProductResponseDto::of).toList();
    }

    @GetMapping("/{id}")
    public ProductResponseDto findById(@PathVariable Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Товар не найден"));
        return ProductResponseDto.of(product);
    }

   /* @GetMapping
    public List<ProductResponseDto> findByCategoryId(@RequestParam Long categoryId){
       return productRepository.findByCategoryId(categoryId).stream().map(ProductResponseDto::of).toList();
    }*/

}
