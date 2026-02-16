import { ChevronLeftIcon, ChevronRightIcon } from "@chakra-ui/icons";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";

import {
  Box,
  Button,
  Flex,
  IconButton,
  Image,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";
import React, { useState } from "react";
import theme from "../../theme";
import { useSwipeable } from "react-swipeable";

function GuideModel({ images, isHelpOpen, onHelpClose, title }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );

  const closeColor = useColorModeValue(
    "custom.lightModeRed",
    "custom.darkModeRed"
  );

  const focusColor = useColorModeValue(
    "#4E5258", // light mode color (example)
    "#A3AEBD" // dark mode color (example)
  );

  const borderColor = useColorModeValue(
    "custom.lightModalBorder",
    "custom.darkModalBorder"
  );
  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    arrows: true,
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const swipeHandlers = useSwipeable({
    onSwipedLeft: () => nextSlide(),
    onSwipedRight: () => prevSlide(),
    trackMouse: true, // also supports swipe with mouse for desktop
  });

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );
  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  return (
    <Modal isOpen={isHelpOpen} onClose={onHelpClose} size={"md"} isCentered>
      <ModalOverlay bg={modalOverlayBg} />
      <ModalContent
        bg={useColorModeValue(
          theme.colors.custom.lightModeBg,
          theme.colors.custom.darkModeBg
        )}
        color={textColor}
        width={{ base: "90%", md: "100%" }}
        maxW="656px"
        boxShadow={modalBoxShadow}
      >
        <ModalHeader
          textAlign={"center"}
          p={1}
          mt={3}
          fontSize={"md"}
          color={textColor}
        >
          {title}
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody mb={6}>
          <Flex
            justifyContent="center"
            alignItems="center"
            position="relative"
            {...swipeHandlers}
          >
            {images.length > 1 && (
              <IconButton
                icon={<ChevronLeftIcon />}
                onClick={prevSlide}
                position="absolute"
                left="0"
                top="50%"
                transform="translateY(-50%)"
                zIndex="1"
                variant="ghost"
              />
            )}

            <TransformWrapper>
              <TransformComponent>
                {/* Zoomable and Centered Image */}
                <Box
                  w="100%"
                  display="flex"
                  justifyContent="center"
                  alignItems="center"
                  overflow="hidden"
                  maxH="70vh"
                >
                  <Image
                    src={images[currentIndex]}
                    alt={`Step ${currentIndex + 1}`}
                    borderRadius="md"
                    objectFit="contain"
                    w={"80%"}
                  // maxH={"100px"}
                  />
                </Box>
              </TransformComponent>
            </TransformWrapper>
            {images.length > 1 && (
              <IconButton
                icon={<ChevronRightIcon />}
                onClick={nextSlide}
                position="absolute"
                right="0"
                top="50%"
                transform="translateY(-50%)"
                zIndex="1"
                variant="unStyled"
              />
            )}
          </Flex>

          {images.length > 1 && (
            <Text
              mt={4}
              fontSize="sm"
              textAlign="center"
              color={secondaryTextColor}
            >
              Step {currentIndex + 1} of {images.length}
            </Text>
          )}
        </ModalBody>

        {/* <Box
          mt={8}
          borderBottomWidth="2px"
          borderBottomStyle="solid"
          borderColor={borderColor}
        /> */}

        {/* <ModalFooter
          flexDirection="column"
          alignItems="center"
          p={0}
          mt={3}
          mb={3}
        >
          <Button
            onClick={onHelpClose}
            w="144px"
            h={"34px"}
            border="1px"
            background="transparent"
            color={closeColor}
            borderColor={closeColor}
            _hover={{ background: "none" }}
            borderRadius={"8px"}
          >
            Close
          </Button>
        </ModalFooter> */}
      </ModalContent>
    </Modal>
  );
}

export default GuideModel;
