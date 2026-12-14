# These executables link the same implementation with the same compile
# settings. Share compilation while each test keeps its own process and hooks.
add_library(ark_network_http_plugin_objects OBJECT ../../src/plugins/http/http_plugin.cpp)
add_library(ark_network_http_service_objects OBJECT
    ../../src/plugins/net/http_client_module_impl.cpp
    ../../src/plugins/http/http_server_module_impl.cpp)
foreach(target ark_network_http_plugin_objects ark_network_http_service_objects)
    target_link_libraries(${target} PRIVATE ark::config tomlplusplus::tomlplusplus)
    target_include_directories(${target} PRIVATE "${PROJECT_SOURCE_DIR}/src/plugins")
endforeach()

add_executable(ark_network_tests
    main.cpp
    framing.cpp
    logging.cpp
    endpoint_lifetime.cpp
    tcp_websocket.cpp
    rudp.cpp
    http.cpp
    ../../src/plugins/net/tcp_client.cpp
    ../../src/plugins/net/tcp_server.cpp
    ../../src/plugins/net/websocket_client.cpp
    ../../src/plugins/net/websocket_server.cpp
    ../../src/plugins/net/rudp_client.cpp
    ../../src/plugins/net/rudp_server.cpp
    ../../src/plugins/net/http_server.cpp)
target_link_libraries(ark_network_tests PRIVATE ark::config tomlplusplus::tomlplusplus
    ark_network_http_plugin_objects ark_network_http_service_objects)
target_include_directories(ark_network_tests PRIVATE "${PROJECT_SOURCE_DIR}/src/plugins")
add_custom_target(check-network
    COMMAND $<TARGET_FILE:ark_network_tests>
    DEPENDS ark_network_tests
    USES_TERMINAL)

# Keep allocation-failure injection isolated from transport and framing tests.
add_executable(ark_net_message_tests main.cpp message_ownership.cpp framing.cpp)
set_property(TARGET ark_net_message_tests PROPERTY LINK_LIBRARIES ark::net)
add_executable(ark_net_message_failure_tests main.cpp message_failure.cpp)
set_property(TARGET ark_net_message_failure_tests PROPERTY LINK_LIBRARIES ark::net)
add_custom_target(check-net-message
    COMMAND $<TARGET_FILE:ark_net_message_tests>
    COMMAND $<TARGET_FILE:ark_net_message_failure_tests>
    DEPENDS ark_net_message_tests ark_net_message_failure_tests
    USES_TERMINAL VERBATIM)
add_dependencies(check-network check-net-message)

# Observe private HTTP reservations in a separate production translation unit;
# global allocation replacement must not affect the other network regressions.
add_executable(ark_http_startup_failure_tests main.cpp http_startup_failure.cpp)
target_link_libraries(ark_http_startup_failure_tests PRIVATE ark::config tomlplusplus::tomlplusplus
    ark_network_http_plugin_objects)
target_include_directories(ark_http_startup_failure_tests PRIVATE "${PROJECT_SOURCE_DIR}/src/plugins")
add_custom_target(check-http-startup-failure
    COMMAND $<TARGET_FILE:ark_http_startup_failure_tests>
    DEPENDS ark_http_startup_failure_tests USES_TERMINAL VERBATIM)
add_dependencies(check-network check-http-startup-failure)

add_executable(ark_http_resource_cleanup_tests main.cpp http_resource_cleanup.cpp)
target_link_libraries(ark_http_resource_cleanup_tests PRIVATE ark::config tomlplusplus::tomlplusplus
    ark_network_http_plugin_objects ark_network_http_service_objects)
target_include_directories(ark_http_resource_cleanup_tests PRIVATE "${PROJECT_SOURCE_DIR}/src/plugins")
add_custom_target(check-http-resource-cleanup
    COMMAND $<TARGET_FILE:ark_http_resource_cleanup_tests>
    DEPENDS ark_http_resource_cleanup_tests USES_TERMINAL VERBATIM)
add_dependencies(check-network check-http-resource-cleanup)

# Retained startup owners must never hang the test runner on failure.
add_library(ark_http_startup_install_fixture SHARED http_client_startup_install.cpp)
set_target_properties(ark_http_startup_install_fixture PROPERTIES PREFIX "" DEBUG_POSTFIX "_d"
    CXX_VISIBILITY_PRESET hidden VISIBILITY_INLINES_HIDDEN YES)
target_link_libraries(ark_http_startup_install_fixture PRIVATE ark::config)
target_include_directories(ark_http_startup_install_fixture PRIVATE "${PROJECT_SOURCE_DIR}/src/plugins")
add_executable(ark_http_client_startup_cleanup_tests http_client_startup_cleanup.cpp)
target_link_libraries(ark_http_client_startup_cleanup_tests PRIVATE ark::config)
target_include_directories(ark_http_client_startup_cleanup_tests PRIVATE "${PROJECT_SOURCE_DIR}/src/plugins")
add_custom_target(check-http-client-startup-cleanup
    COMMAND ${CMAKE_COMMAND} "-DPROGRAM=$<TARGET_FILE:ark_http_client_startup_cleanup_tests>"
        "-DFIXTURE_DIR=$<TARGET_FILE_DIR:ark_http_startup_install_fixture>"
        -P "${CMAKE_CURRENT_SOURCE_DIR}/http_client_startup_cleanup.cmake"
    DEPENDS ark_http_client_startup_cleanup_tests ark_http_startup_install_fixture USES_TERMINAL VERBATIM)
add_dependencies(check-network check-http-client-startup-cleanup)

# Keep persistent allocation rejection and retained native ownership isolated.
add_library(ark_http_server_startup_install_fixture SHARED http_server_startup_install.cpp)
set_target_properties(ark_http_server_startup_install_fixture PROPERTIES PREFIX "" DEBUG_POSTFIX "_d"
    CXX_VISIBILITY_PRESET hidden VISIBILITY_INLINES_HIDDEN YES)
target_link_libraries(ark_http_server_startup_install_fixture PRIVATE ark::config tomlplusplus::tomlplusplus)
target_include_directories(ark_http_server_startup_install_fixture PRIVATE "${PROJECT_SOURCE_DIR}/src/plugins")
add_executable(ark_http_server_startup_ownership_tests http_server_startup_ownership.cpp)
target_link_libraries(ark_http_server_startup_ownership_tests PRIVATE ark::config tomlplusplus::tomlplusplus
    ark_network_http_plugin_objects)
target_include_directories(ark_http_server_startup_ownership_tests PRIVATE "${PROJECT_SOURCE_DIR}/src/plugins")
add_custom_target(check-http-server-startup-ownership
    COMMAND ${CMAKE_COMMAND} "-DPROGRAM=$<TARGET_FILE:ark_http_server_startup_ownership_tests>"
        "-DFIXTURE_DIR=$<TARGET_FILE_DIR:ark_http_server_startup_install_fixture>"
        -P "${CMAKE_CURRENT_SOURCE_DIR}/http_server_startup_ownership.cmake"
    DEPENDS ark_http_server_startup_ownership_tests ark_http_server_startup_install_fixture USES_TERMINAL VERBATIM)
add_dependencies(check-network check-http-server-startup-ownership)
