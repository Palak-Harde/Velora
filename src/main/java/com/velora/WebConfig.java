package com.velora;

import com.velora.service.AuthService;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.HandlerInterceptor;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    private final AuthService auth;

    public WebConfig(AuthService auth) {
        this.auth = auth;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new HandlerInterceptor() {
            @Override
            public boolean preHandle(HttpServletRequest request,
                                     HttpServletResponse response, Object handler) {
                response.setHeader("Cache-Control", "no-store");
                String method = request.getMethod();
                if (!method.equals("GET") && !method.equals("HEAD") && !method.equals("OPTIONS")) {
                    auth.checkCsrf(request);
                }
                return true;
            }
        }).addPathPatterns("/api/**");
    }
}
