@echo off
set "JAVA_HOME=C:\Users\nexer\.jdk\jdk-21\jdk-21.0.10"
set "MAVEN_HOME=C:\Users\nexer\.m2\wrapper\dists\apache-maven-3.9.11\03d7e36a140982eea48e22c1dcac01d8862b2550b2939e09a0809bbc5182a5bc"
"%MAVEN_HOME%\bin\mvn.cmd" %*
