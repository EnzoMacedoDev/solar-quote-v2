package br.com.gdssolar.solarquote.repository;

import br.com.gdssolar.solarquote.entity.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {

    Optional<Cliente> findByNomeIgnoreCase(String nome);

    List<Cliente> findTop10ByNomeContainingIgnoreCaseOrderByNomeAsc(String trecho);
}
