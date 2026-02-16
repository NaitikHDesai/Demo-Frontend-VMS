import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  Flex,
  IconButton,
  Text,
  Box,
  useColorModeValue,
  Tooltip,
  Button,
  Input,
} from "@chakra-ui/react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@chakra-ui/icons";
import { Document, Page } from "react-pdf";
import { useEffect, useState } from "react";
import { useSwipeable } from "react-swipeable";
import theme from "../../theme";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";

function PdfModal({ isOpen, onClose, pdfUrl }) {
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [jumpPage, setJumpPage] = useState("");
  // Reset page on open
  useEffect(() => {
    if (isOpen) setPageNumber(1);
  }, [isOpen]);

  const textColor = useColorModeValue(
    "custom.lightModeText",
    "custom.darkModeText"
  );

  const modalOverlayBg = useColorModeValue(
    "rgba(255, 255, 255, 0.85)",
    "rgba(0, 0, 0, 0.85)"
  );

  const modalBoxShadow = useColorModeValue(
    "0 8px 40px rgba(0, 0, 0, 0.3)",
    "0 8px 40px rgba(0, 0, 0, 0.3)"
  );

  const focusColor = useColorModeValue(
      "#4E5258", // light mode color (example)
      "#A3AEBD" // dark mode color (example)
    );


    const secondaryTextColor = useColorModeValue(
    theme.colors.custom.lightSecondaryText,
    theme.colors.custom.darkSecondaryText
  );

  
  // ✅ Correct page navigation
  const nextPage = () => {
    setPageNumber((p) => Math.min(p + 1, numPages));
  };

  const prevPage = () => {
    setPageNumber((p) => Math.max(p - 1, 1));
  };

  // ✅ Swipe support
  const swipeHandlers = useSwipeable({
    onSwipedLeft: nextPage,
    onSwipedRight: prevPage,
    trackMouse: true,
  });

  const handlePageChange = (page) => {
    if (page < 1 || page > numPages) return;
    setPageNumber(page);
  };

  const handleJumpToPage = () => {
    const page = Number(jumpPage);
    if (!page || page < 1 || page > numPages) return;
    setPageNumber(page);
    setJumpPage("");
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md" isCentered>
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
          User Manual
        </ModalHeader>
        {/* <ModalCloseButton /> */}

        {/* PDF AREA – NO SCROLL */}
        <ModalBody mb={6}>
          <Flex
            justifyContent="center"
            alignItems="center"
            position="relative"
            {...swipeHandlers}
          >
            <Document
              file={pdfUrl}
              onLoadSuccess={({ numPages }) => setNumPages(numPages)}
              loading="Loading PDF..."
            >
              <TransformWrapper
                initialScale={1}
                minScale={1}
                maxScale={4}
                centerOnInit
                pinch={{ disabled: false }}
                doubleClick={{ mode: "zoomIn" }}
                wheel={{ step: 0.2 }}
                panning={{ velocityDisabled: true }}
              >
                {({ scale }) => (
                  <TransformComponent>
                    <Box
                      display="flex"
                      justifyContent="center"
                      alignItems="center"
                      maxH="70vh"
                      overflow="hidden"
                      /* 👇 KEY: prevents swipe conflict */
                      touchAction={scale > 1 ? "none" : "pan-y"}
                    >
                      <Page
                        pageNumber={pageNumber}
                        height={500}
                        renderTextLayer={false}
                        renderAnnotationLayer={false}
                      />
                    </Box>
                  </TransformComponent>
                )}
              </TransformWrapper>
            </Document>
          </Flex>
        </ModalBody>

        {/* BOTTOM PAGINATION */}
        <Box borderTop="1px solid" borderColor="gray.200" py={3}>
          {numPages > 1 && (
            <Box borderTop="1px solid" borderColor="gray.200" py={3}>
              <Flex
                justifyContent="center"
                alignItems="center"
                gap={{ base: 2, md: 4 }}
                wrap="wrap"
              >
                {/* Pagination Controls */}
                <Flex gap={{ base: 1, md: 2 }} align="center">
                  <Tooltip label="First Page">
                    <IconButton
                      aria-label="First Page"
                      icon={<ArrowLeftIcon />}
                      onClick={() => handlePageChange(1)}
                      isDisabled={pageNumber === 1}
                      size="sm"
                      display={{ base: "none", lg: "flex" }}
                    />
                  </Tooltip>

                  <Tooltip label="Previous Page">
                    <IconButton
                      aria-label="Previous Page"
                      icon={<ChevronLeftIcon />}
                      onClick={() => handlePageChange(pageNumber - 1)}
                      isDisabled={pageNumber === 1}
                      size="sm"
                    />
                  </Tooltip>

                  <Text fontSize="md" fontWeight="medium">
                    {pageNumber} of {numPages}
                  </Text>

                  <Tooltip label="Next Page">
                    <IconButton
                      aria-label="Next Page"
                      icon={<ChevronRightIcon />}
                      onClick={() => handlePageChange(pageNumber + 1)}
                      isDisabled={pageNumber === numPages}
                      size="sm"
                    />
                  </Tooltip>

                  <Tooltip label="Last Page">
                    <IconButton
                      aria-label="Last Page"
                      icon={<ArrowRightIcon />}
                      onClick={() => handlePageChange(numPages)}
                      isDisabled={pageNumber === numPages}
                      size="sm"
                      display={{ base: "none", lg: "flex" }}
                    />
                  </Tooltip>
                </Flex>

                {/* Go to Page */}
                <Flex alignItems="center" gap={2}>
                  <Text fontSize="md">Go to</Text>

                  <Input
                    fontSize="md"
                    type="number"
                    value={jumpPage}
                    onChange={(e) => setJumpPage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleJumpToPage();
                    }}
                    width={{ base: "40px", md: "50px" }}
                    textAlign="center"
                    borderColor={secondaryTextColor}
                    _focus={{
                      borderColor: focusColor,
                      boxShadow: ` 0 0 0 0.5px ${focusColor}`,
                    }}
                    _hover={{
                      boxShadow: `0 0 0 0.5px ${focusColor}`, // show shadow on hover
                      borderColor: focusColor, // keep border unchanged
                    }}
                    p={1}
                    height={{ base: "30px", md: "30px" }}
                    // disabled={tabularLoading}
                  />

                  <Text fontSize="md">Page</Text>

                  <Button
                    size="sm"
                    onClick={handleJumpToPage}
                    display={{ base: "none", lg: "flex" }}
                  >
                    Go
                  </Button>
                </Flex>
              </Flex>
            </Box>
          )}
        </Box>
      </ModalContent>
    </Modal>
  );
}

export default PdfModal;
